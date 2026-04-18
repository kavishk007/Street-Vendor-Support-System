const pool = require('../../config/db');
const { AppError } = require('../../middleware/errorHandler');

class VendorDashboardService {
    async getStats(vendorId) {
        const [[stats]] = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM vendor_product WHERE vendor_id = ?) as total_products,
                (SELECT COUNT(*) FROM vendor_product WHERE vendor_id = ? AND availability_status = 'available') as active_products,
                (SELECT COUNT(DISTINCT ov.order_id) FROM order_vendor ov JOIN orders o ON ov.order_id = o.order_id WHERE ov.vendor_id = ?) as total_orders,
                (SELECT COUNT(DISTINCT ov.order_id) FROM order_vendor ov JOIN orders o ON ov.order_id = o.order_id WHERE ov.vendor_id = ? AND o.status IN ('pending','confirmed','preparing')) as active_orders,
                (SELECT COALESCE(SUM(amount), 0) FROM vendor_earnings WHERE vendor_id = ?) as total_revenue,
                (SELECT COALESCE(SUM(amount), 0) FROM vendor_earnings WHERE vendor_id = ? AND status = 'settled') as settled_revenue,
                (SELECT COALESCE(SUM(amount), 0) FROM vendor_earnings WHERE vendor_id = ? AND status = 'pending') as pending_revenue
        `, [vendorId, vendorId, vendorId, vendorId, vendorId, vendorId, vendorId]);
        return stats;
    }

    async getProducts(vendorId) {
        const [products] = await pool.query(`
            SELECT vp.vendor_product_id, vp.price, vp.availability_status, vp.created_at,
                   p.product_id, p.product_name, p.description, p.category, p.image_url,
                   COALESCE(i.stock_quantity, 0) as stock_quantity
            FROM vendor_product vp
            JOIN products p ON vp.product_id = p.product_id
            LEFT JOIN inventory i ON vp.vendor_product_id = i.vendor_product_id
            WHERE vp.vendor_id = ?
            ORDER BY p.product_name
        `, [vendorId]);
        return products;
    }

    async addProduct(vendorId, data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            let productId = data.product_id;

            // If product doesn't exist, create it
            if (!productId) {
                const [result] = await conn.query(
                    'INSERT INTO products (product_name, description, category, image_url) VALUES (?, ?, ?, ?)',
                    [data.product_name, data.description || '', data.category || 'General', data.image_url || null]
                );
                productId = result.insertId;
            }

            // Check if vendor already sells this product
            const [existing] = await conn.query(
                'SELECT vendor_product_id FROM vendor_product WHERE vendor_id = ? AND product_id = ?',
                [vendorId, productId]
            );
            if (existing.length > 0) {
                throw new AppError('You already sell this product', 409);
            }

            // Create vendor-product mapping
            const [vpResult] = await conn.query(
                'INSERT INTO vendor_product (vendor_id, product_id, price, availability_status) VALUES (?, ?, ?, ?)',
                [vendorId, productId, data.price, data.availability_status || 'available']
            );

            // Create inventory record
            await conn.query(
                'INSERT INTO inventory (vendor_product_id, stock_quantity) VALUES (?, ?)',
                [vpResult.insertId, data.stock_quantity || 0]
            );

            await conn.commit();
            return { vendor_product_id: vpResult.insertId, product_id: productId };
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async updateProduct(vendorId, vpId, data) {
        // Verify ownership
        const [vp] = await pool.query(
            'SELECT vendor_product_id FROM vendor_product WHERE vendor_product_id = ? AND vendor_id = ?',
            [vpId, vendorId]
        );
        if (vp.length === 0) throw new AppError('Product not found or access denied', 404);

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            if (data.price !== undefined || data.availability_status) {
                const updates = [];
                const params = [];
                if (data.price !== undefined) { updates.push('price = ?'); params.push(data.price); }
                if (data.availability_status) { updates.push('availability_status = ?'); params.push(data.availability_status); }
                params.push(vpId);
                await conn.query(`UPDATE vendor_product SET ${updates.join(', ')} WHERE vendor_product_id = ?`, params);
            }

            if (data.stock_quantity !== undefined) {
                await conn.query(
                    'UPDATE inventory SET stock_quantity = ? WHERE vendor_product_id = ?',
                    [data.stock_quantity, vpId]
                );
            }

            if (data.product_name || data.description || data.category || data.image_url !== undefined) {
                const [vpRow] = await conn.query('SELECT product_id FROM vendor_product WHERE vendor_product_id = ?', [vpId]);
                if (vpRow.length > 0) {
                    const pUpdates = [];
                    const pParams = [];
                    if (data.product_name) { pUpdates.push('product_name = ?'); pParams.push(data.product_name); }
                    if (data.description) { pUpdates.push('description = ?'); pParams.push(data.description); }
                    if (data.category) { pUpdates.push('category = ?'); pParams.push(data.category); }
                    if (data.image_url !== undefined) { pUpdates.push('image_url = ?'); pParams.push(data.image_url || null); }
                    
                    if (pUpdates.length > 0) {
                        pParams.push(vpRow[0].product_id);
                        await conn.query(`UPDATE products SET ${pUpdates.join(', ')} WHERE product_id = ?`, pParams);
                    }
                }
            }

            await conn.commit();
            return { success: true };
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async deleteProduct(vendorId, vpId) {
        const [vp] = await pool.query(
            'SELECT vendor_product_id FROM vendor_product WHERE vendor_product_id = ? AND vendor_id = ?',
            [vpId, vendorId]
        );
        if (vp.length === 0) throw new AppError('Product not found or access denied', 404);

        await pool.query('DELETE FROM vendor_product WHERE vendor_product_id = ?', [vpId]);
        return { success: true };
    }

    async getOrders(vendorId) {
        const [orders] = await pool.query(`
            SELECT DISTINCT o.order_id, o.order_date, o.status, o.total_amount, o.notes,
                   c.full_name as customer_name, c.phone as customer_phone,
                   a.address_details, a.city, a.pincode
            FROM orders o
            JOIN order_vendor ov ON o.order_id = ov.order_id
            JOIN customers c ON o.customer_id = c.customer_id
            LEFT JOIN address a ON o.address_id = a.address_id
            WHERE ov.vendor_id = ?
            ORDER BY o.order_date DESC
        `, [vendorId]);

        // Get items for each order that belong to this vendor
        for (const order of orders) {
            const [items] = await pool.query(`
                SELECT oi.quantity, oi.unit_price, p.product_name, p.category
                FROM order_item oi
                JOIN vendor_product vp ON oi.vendor_product_id = vp.vendor_product_id
                JOIN products p ON vp.product_id = p.product_id
                WHERE oi.order_id = ? AND vp.vendor_id = ?
            `, [order.order_id, vendorId]);
            order.items = items;
            order.vendor_total = items.reduce((sum, i) => sum + (i.quantity * i.unit_price), 0);
        }

        return orders;
    }

    async getEarnings(vendorId) {
        const [earnings] = await pool.query(`
            SELECT ve.*, o.order_date, o.status as order_status,
                   c.full_name as customer_name
            FROM vendor_earnings ve
            JOIN orders o ON ve.order_id = o.order_id
            JOIN customers c ON o.customer_id = c.customer_id
            WHERE ve.vendor_id = ?
            ORDER BY ve.created_at DESC
        `, [vendorId]);
        return earnings;
    }

    async updateOrderStatus(vendorId, orderId, status) {
        // Verify vendor is part of this order
        const [ov] = await pool.query(
            'SELECT order_id FROM order_vendor WHERE order_id = ? AND vendor_id = ?',
            [orderId, vendorId]
        );
        if (ov.length === 0) throw new AppError('Order not found or access denied', 404);

        await pool.query('UPDATE orders SET status = ? WHERE order_id = ?', [status, orderId]);
        return { success: true };
    }
}

module.exports = new VendorDashboardService();
