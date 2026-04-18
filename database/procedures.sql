-- ============================================================
-- Street Vendor Support System — Stored Procedures
-- Transactional Order Creation
-- ============================================================

USE street_vendor_db;

DELIMITER //

-- ============================================================
-- PROCEDURE: create_order
-- Creates an order with items, updates inventory, maps vendors
-- All within a single transaction (COMMIT or ROLLBACK)
-- ============================================================
CREATE PROCEDURE create_order(
    IN p_customer_id INT,
    IN p_address_id  INT,
    IN p_notes       TEXT,
    IN p_items_json  JSON,
    OUT p_order_id   INT,
    OUT p_status     VARCHAR(20)
)
BEGIN
    DECLARE v_total       DECIMAL(12, 2) DEFAULT 0;
    DECLARE v_item_count  INT DEFAULT 0;
    DECLARE v_i           INT DEFAULT 0;
    DECLARE v_vp_id       INT;
    DECLARE v_qty         INT;
    DECLARE v_price       DECIMAL(10, 2);
    DECLARE v_vendor_id   INT;
    DECLARE v_stock       INT;
    DECLARE v_avail       VARCHAR(15);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_status = 'ERROR';
    END;

    START TRANSACTION;

    -- Step 1: Insert the order
    INSERT INTO orders (customer_id, address_id, notes, status, total_amount)
    VALUES (p_customer_id, p_address_id, p_notes, 'pending', 0);

    SET p_order_id = LAST_INSERT_ID();

    -- Get item count from JSON array
    SET v_item_count = JSON_LENGTH(p_items_json);

    -- Step 2: Process each item
    WHILE v_i < v_item_count DO
        SET v_vp_id = JSON_EXTRACT(p_items_json, CONCAT('$[', v_i, '].vendor_product_id'));
        SET v_qty   = JSON_EXTRACT(p_items_json, CONCAT('$[', v_i, '].quantity'));

        -- Get price and availability
        SELECT price, availability_status, vendor_id
        INTO v_price, v_avail, v_vendor_id
        FROM vendor_product
        WHERE vendor_product_id = v_vp_id;

        -- Check availability
        IF v_avail != 'available' THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Product is not available';
        END IF;

        -- Check stock
        SELECT stock_quantity INTO v_stock
        FROM inventory
        WHERE vendor_product_id = v_vp_id;

        IF v_stock < v_qty THEN
            SIGNAL SQLSTATE '45000'
                SET MESSAGE_TEXT = 'Insufficient stock';
        END IF;

        -- Insert order item
        INSERT INTO order_item (order_id, vendor_product_id, quantity, unit_price)
        VALUES (p_order_id, v_vp_id, v_qty, v_price);

        -- Update inventory (reduce stock)
        UPDATE inventory
        SET stock_quantity = stock_quantity - v_qty,
            last_updated = CURRENT_TIMESTAMP
        WHERE vendor_product_id = v_vp_id;

        -- Insert order_vendor mapping (ignore duplicate)
        INSERT IGNORE INTO order_vendor (order_id, vendor_id)
        VALUES (p_order_id, v_vendor_id);

        -- Accumulate total
        SET v_total = v_total + (v_price * v_qty);

        SET v_i = v_i + 1;
    END WHILE;

    -- Step 3: Update order total
    UPDATE orders
    SET total_amount = v_total
    WHERE order_id = p_order_id;

    COMMIT;
    SET p_status = 'SUCCESS';
END //

-- ============================================================
-- PROCEDURE: cancel_order
-- Cancels an order and restores inventory
-- ============================================================
CREATE PROCEDURE cancel_order(
    IN p_order_id INT,
    OUT p_status  VARCHAR(20)
)
BEGIN
    DECLARE v_current_status VARCHAR(20);

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_status = 'ERROR';
    END;

    -- Check current status
    SELECT status INTO v_current_status
    FROM orders WHERE order_id = p_order_id;

    IF v_current_status IN ('delivered', 'cancelled') THEN
        SET p_status = 'CANNOT_CANCEL';
    ELSE
        START TRANSACTION;

        -- Restore inventory for each item
        UPDATE inventory i
        INNER JOIN order_item oi ON i.vendor_product_id = oi.vendor_product_id
        SET i.stock_quantity = i.stock_quantity + oi.quantity,
            i.last_updated = CURRENT_TIMESTAMP
        WHERE oi.order_id = p_order_id;

        -- Update order status
        UPDATE orders
        SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
        WHERE order_id = p_order_id;

        COMMIT;
        SET p_status = 'CANCELLED';
    END IF;
END //

DELIMITER ;
