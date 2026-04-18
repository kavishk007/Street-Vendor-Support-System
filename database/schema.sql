-- ============================================================
-- Street Vendor Support System — Database Schema
-- Normalization: 1NF → 2NF → 3NF → BCNF → 4NF → 5NF
-- ============================================================

CREATE DATABASE IF NOT EXISTS street_vendor_db;
USE street_vendor_db;

-- ============================================================
-- 1. VENDORS
-- ============================================================
CREATE TABLE vendors (
    vendor_id   INT AUTO_INCREMENT PRIMARY KEY,
    vendor_name VARCHAR(100) NOT NULL,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 2. VENDOR_CONTACT (4NF — multi-valued attribute separated)
-- ============================================================
CREATE TABLE vendor_contact (
    vendor_id      INT NOT NULL,
    contact_number VARCHAR(15) NOT NULL,
    PRIMARY KEY (vendor_id, contact_number),
    CONSTRAINT fk_vc_vendor
        FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 3. PRODUCTS
-- ============================================================
CREATE TABLE products (
    product_id   INT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(100) NOT NULL,
    description  TEXT,
    image_url    VARCHAR(255),
    category     VARCHAR(50),
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 4. VENDOR_PRODUCT (2NF — price depends on vendor+product)
--    Many-to-many resolution table
-- ============================================================
CREATE TABLE vendor_product (
    vendor_product_id   INT AUTO_INCREMENT PRIMARY KEY,
    vendor_id           INT NOT NULL,
    product_id          INT NOT NULL,
    price               DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
    availability_status ENUM('available', 'unavailable') DEFAULT 'available',
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_vendor_product (vendor_id, product_id),
    CONSTRAINT fk_vp_vendor
        FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_vp_product
        FOREIGN KEY (product_id) REFERENCES products(product_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 5. CUSTOMERS (3NF — separated from orders)
-- ============================================================
CREATE TABLE customers (
    customer_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id     VARCHAR(50) UNIQUE NOT NULL,
    full_name   VARCHAR(100),
    email       VARCHAR(100),
    phone       VARCHAR(15),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================================
-- 6. ADDRESS (one-to-many with customers)
-- ============================================================
CREATE TABLE address (
    address_id      INT AUTO_INCREMENT PRIMARY KEY,
    customer_id     INT NOT NULL,
    address_label   VARCHAR(50) DEFAULT 'Home',
    address_details TEXT NOT NULL,
    city            VARCHAR(50),
    state           VARCHAR(50),
    pincode         VARCHAR(10),
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_addr_customer
        FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_addr_customer ON address(customer_id);

-- ============================================================
-- 7. ORDERS
-- ============================================================
CREATE TABLE orders (
    order_id     INT AUTO_INCREMENT PRIMARY KEY,
    order_date   DATETIME DEFAULT CURRENT_TIMESTAMP,
    status       ENUM('pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled')
                 DEFAULT 'pending',
    total_amount DECIMAL(12, 2) DEFAULT 0.00,
    customer_id  INT NOT NULL,
    address_id   INT NOT NULL,
    notes        TEXT,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_customer
        FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_order_address
        FOREIGN KEY (address_id) REFERENCES address(address_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_order_customer ON orders(customer_id);
CREATE INDEX idx_order_status   ON orders(status);
CREATE INDEX idx_order_date     ON orders(order_date);

-- ============================================================
-- 8. ORDER_ITEM (links orders to vendor_products)
-- ============================================================
CREATE TABLE order_item (
    order_id          INT NOT NULL,
    vendor_product_id INT NOT NULL,
    quantity          INT NOT NULL CHECK (quantity > 0),
    unit_price        DECIMAL(10, 2) NOT NULL,
    PRIMARY KEY (order_id, vendor_product_id),
    CONSTRAINT fk_oi_order
        FOREIGN KEY (order_id) REFERENCES orders(order_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_oi_vp
        FOREIGN KEY (vendor_product_id) REFERENCES vendor_product(vendor_product_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 9. INVENTORY (BCNF — uses vendor_product_id, not vendor+product)
-- ============================================================
CREATE TABLE inventory (
    inventory_id      INT AUTO_INCREMENT PRIMARY KEY,
    vendor_product_id INT NOT NULL UNIQUE,
    stock_quantity    INT DEFAULT 0 CHECK (stock_quantity >= 0),
    last_updated      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_inv_vp
        FOREIGN KEY (vendor_product_id) REFERENCES vendor_product(vendor_product_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- 10. ORDER_VENDOR (5NF — join dependency removed)
-- ============================================================
CREATE TABLE order_vendor (
    order_id  INT NOT NULL,
    vendor_id INT NOT NULL,
    PRIMARY KEY (order_id, vendor_id),
    CONSTRAINT fk_ov_order
        FOREIGN KEY (order_id) REFERENCES orders(order_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_ov_vendor
        FOREIGN KEY (vendor_id) REFERENCES vendors(vendor_id)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;
