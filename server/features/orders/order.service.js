const pool = require('../../config/db');
const { AppError } = require('../../middleware/errorHandler');

class OrderService {
    async getAll(filters = {}) {
        let query = `
            SELECT o.order_id, o.order_date, o.status, o.total_amount, o.notes,
                   c.customer_id, c.full_name AS customer_name, c.user_id,
                   a.address_details, a.city,
                   COUNT(oi.vendor_product_id) AS item_count
            FROM orders o
            JOIN customers c ON o.customer_id = c.customer_id
            JOIN address a ON o.address_id = a.address_id
            LEFT JOIN order_item oi ON o.order_id = oi.order_id
        `;
        const params = [];
        const conditions = [];

        if (filters.customer_id) {
            conditions.push('o.customer_id = ?');
            params.push(filters.customer_id);
        }
        if (filters.status) {
            conditions.push('o.status = ?');
            params.push(filters.status);
        }
        if (filters.from_date) {
            conditions.push('o.order_date >= ?');
            params.push(filters.from_date);
        }
        if (filters.to_date) {
            conditions.push('o.order_date <= ?');
            params.push(filters.to_date);
        }

        if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
        query += ' GROUP BY o.order_id ORDER BY o.order_date DESC';

        const [rows] = await pool.query(query, params);

        // Fetch items for each order
        for (const order of rows) {
            const [items] = await pool.query(`
                SELECT oi.quantity, oi.unit_price, p.product_name, p.category, v.vendor_name
                FROM order_item oi
                JOIN vendor_product vp ON oi.vendor_product_id = vp.vendor_product_id
                JOIN products p ON vp.product_id = p.product_id
                JOIN vendors v ON vp.vendor_id = v.vendor_id
                WHERE oi.order_id = ?
            `, [order.order_id]);
            order.items = items;
        }

        return rows;
    }

    async getById(id) {
        const [orders] = await pool.query(`
            SELECT o.*, c.full_name AS customer_name, c.user_id, c.email AS customer_email,
                   a.address_details, a.city, a.state, a.pincode, a.address_label
            FROM orders o
            JOIN customers c ON o.customer_id = c.customer_id
            JOIN address a ON o.address_id = a.address_id
            WHERE o.order_id = ?
        `, [id]);

        if (orders.length === 0) throw new AppError('Order not found', 404);

        // Get order items with product and vendor info
        const [items] = await pool.query(`
            SELECT oi.quantity, oi.unit_price, (oi.quantity * oi.unit_price) AS subtotal,
                   p.product_id, p.product_name, p.category, p.image_url,
                   v.vendor_id, v.vendor_name,
                   vp.vendor_product_id, vp.availability_status
            FROM order_item oi
            JOIN vendor_product vp ON oi.vendor_product_id = vp.vendor_product_id
            JOIN products p ON vp.product_id = p.product_id
            JOIN vendors v ON vp.vendor_id = v.vendor_id
            WHERE oi.order_id = ?
        `, [id]);

        // Get vendors involved
        const [vendors] = await pool.query(`
            SELECT v.vendor_id, v.vendor_name
            FROM order_vendor ov
            JOIN vendors v ON ov.vendor_id = v.vendor_id
            WHERE ov.order_id = ?
        `, [id]);

        return { ...orders[0], items, vendors };
    }

    async create(data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // Validate customer and address
            const [customer] = await conn.query('SELECT customer_id FROM customers WHERE customer_id = ?', [data.customer_id]);
            if (customer.length === 0) throw new AppError('Customer not found', 404);

            const [address] = await conn.query('SELECT address_id FROM address WHERE address_id = ? AND customer_id = ?', [data.address_id, data.customer_id]);
            if (address.length === 0) throw new AppError('Address not found or does not belong to customer', 400);

            // Step 1: Insert order
            const [orderResult] = await conn.query(
                'INSERT INTO orders (customer_id, address_id, notes, status, total_amount) VALUES (?, ?, ?, ?, ?)',
                [data.customer_id, data.address_id, data.notes || null, 'pending', 0]
            );
            const orderId = orderResult.insertId;

            let totalAmount = 0;
            const vendorIds = new Set();

            // Step 2: Process each item
            for (const item of data.items) {
                // Get vendor_product info
                const [vp] = await conn.query(
                    'SELECT vendor_product_id, price, availability_status, vendor_id FROM vendor_product WHERE vendor_product_id = ?',
                    [item.vendor_product_id]
                );
                if (vp.length === 0) throw new AppError(`Vendor product ${item.vendor_product_id} not found`, 404);
                if (vp[0].availability_status !== 'available') throw new AppError(`Product ${item.vendor_product_id} is not available`, 400);

                // Check stock
                const [stock] = await conn.query(
                    'SELECT stock_quantity FROM inventory WHERE vendor_product_id = ?',
                    [item.vendor_product_id]
                );
                if (stock.length === 0 || stock[0].stock_quantity < item.quantity) {
                    throw new AppError(`Insufficient stock for product ${item.vendor_product_id}`, 400);
                }

                // Insert order item
                await conn.query(
                    'INSERT INTO order_item (order_id, vendor_product_id, quantity, unit_price) VALUES (?, ?, ?, ?)',
                    [orderId, item.vendor_product_id, item.quantity, vp[0].price]
                );

                // Step 3: Update inventory
                await conn.query(
                    'UPDATE inventory SET stock_quantity = stock_quantity - ?, last_updated = CURRENT_TIMESTAMP WHERE vendor_product_id = ?',
                    [item.quantity, item.vendor_product_id]
                );

                totalAmount += vp[0].price * item.quantity;
                vendorIds.add(vp[0].vendor_id);
            }

            // Update total amount
            await conn.query('UPDATE orders SET total_amount = ? WHERE order_id = ?', [totalAmount, orderId]);

            // Step 4: Insert order_vendor mappings
            for (const vendorId of vendorIds) {
                await conn.query('INSERT INTO order_vendor (order_id, vendor_id) VALUES (?, ?)', [orderId, vendorId]);
            }

            await conn.commit();
            return this.getById(orderId);
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async updateStatus(id, status) {
        const validStatuses = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) throw new AppError('Invalid status', 400);

        // If cancelling, restore inventory
        if (status === 'cancelled') {
            const conn = await pool.getConnection();
            try {
                await conn.beginTransaction();

                const [order] = await conn.query('SELECT status FROM orders WHERE order_id = ?', [id]);
                if (order.length === 0) throw new AppError('Order not found', 404);
                if (order[0].status === 'delivered') throw new AppError('Cannot cancel a delivered order', 400);
                if (order[0].status === 'cancelled') throw new AppError('Order already cancelled', 400);

                // Restore stock
                await conn.query(`
                    UPDATE inventory i
                    INNER JOIN order_item oi ON i.vendor_product_id = oi.vendor_product_id
                    SET i.stock_quantity = i.stock_quantity + oi.quantity, i.last_updated = CURRENT_TIMESTAMP
                    WHERE oi.order_id = ?
                `, [id]);

                await conn.query('UPDATE orders SET status = ? WHERE order_id = ?', ['cancelled', id]);

                await conn.commit();
            } catch (err) {
                await conn.rollback();
                throw err;
            } finally {
                conn.release();
            }
        } else {
            const [result] = await pool.query('UPDATE orders SET status = ? WHERE order_id = ?', [status, id]);
            if (result.affectedRows === 0) throw new AppError('Order not found', 404);
        }

        return this.getById(id);
    }
}

module.exports = new OrderService();
