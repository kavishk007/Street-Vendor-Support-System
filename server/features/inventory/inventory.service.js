const pool = require('../../config/db');
const { AppError } = require('../../middleware/errorHandler');

class InventoryService {
    async getAll(filters = {}) {
        let query = `
            SELECT i.inventory_id, i.stock_quantity, i.last_updated,
                   vp.vendor_product_id, vp.price, vp.availability_status,
                   v.vendor_id, v.vendor_name,
                   p.product_id, p.product_name, p.category
            FROM inventory i
            JOIN vendor_product vp ON i.vendor_product_id = vp.vendor_product_id
            JOIN vendors v ON vp.vendor_id = v.vendor_id
            JOIN products p ON vp.product_id = p.product_id
        `;
        const params = [];
        const conditions = [];

        if (filters.low_stock === 'true') {
            conditions.push('i.stock_quantity <= 10');
        }
        if (filters.vendor_id) {
            conditions.push('v.vendor_id = ?');
            params.push(filters.vendor_id);
        }
        if (filters.out_of_stock === 'true') {
            conditions.push('i.stock_quantity = 0');
        }

        if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
        query += ' ORDER BY i.stock_quantity ASC';

        const [rows] = await pool.query(query, params);
        return rows;
    }

    async updateStock(vendorProductId, quantity) {
        if (quantity < 0) throw new AppError('Stock quantity cannot be negative', 400);

        const [result] = await pool.query(
            'UPDATE inventory SET stock_quantity = ?, last_updated = CURRENT_TIMESTAMP WHERE vendor_product_id = ?',
            [quantity, vendorProductId]
        );
        if (result.affectedRows === 0) throw new AppError('Inventory record not found', 404);

        // Auto-update availability
        if (quantity === 0) {
            await pool.query("UPDATE vendor_product SET availability_status = 'unavailable' WHERE vendor_product_id = ?", [vendorProductId]);
        } else {
            await pool.query("UPDATE vendor_product SET availability_status = 'available' WHERE vendor_product_id = ?", [vendorProductId]);
        }

        const [rows] = await pool.query(`
            SELECT i.*, vp.price, v.vendor_name, p.product_name
            FROM inventory i
            JOIN vendor_product vp ON i.vendor_product_id = vp.vendor_product_id
            JOIN vendors v ON vp.vendor_id = v.vendor_id
            JOIN products p ON vp.product_id = p.product_id
            WHERE i.vendor_product_id = ?
        `, [vendorProductId]);
        return rows[0];
    }

    async getDashboardStats() {
        const [vendorCount] = await pool.query('SELECT COUNT(*) AS count FROM vendors');
        const [productCount] = await pool.query('SELECT COUNT(*) AS count FROM products');
        const [customerCount] = await pool.query('SELECT COUNT(*) AS count FROM customers');
        const [orderStats] = await pool.query(`
            SELECT
                COUNT(*) AS total_orders,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_orders,
                SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
                COALESCE(SUM(total_amount), 0) AS total_revenue
            FROM orders
        `);
        const [lowStock] = await pool.query('SELECT COUNT(*) AS count FROM inventory WHERE stock_quantity <= 10');
        const [topProducts] = await pool.query(`
            SELECT p.product_name, SUM(oi.quantity) AS total_sold
            FROM order_item oi
            JOIN vendor_product vp ON oi.vendor_product_id = vp.vendor_product_id
            JOIN products p ON vp.product_id = p.product_id
            GROUP BY p.product_id
            ORDER BY total_sold DESC
            LIMIT 5
        `);
        const [topVendors] = await pool.query(`
            SELECT v.vendor_name, COUNT(ov.order_id) AS total_orders
            FROM order_vendor ov
            JOIN vendors v ON ov.vendor_id = v.vendor_id
            GROUP BY v.vendor_id
            ORDER BY total_orders DESC
            LIMIT 5
        `);

        return {
            vendors: vendorCount[0].count,
            products: productCount[0].count,
            customers: customerCount[0].count,
            ...orderStats[0],
            low_stock_items: lowStock[0].count,
            top_products: topProducts,
            top_vendors: topVendors
        };
    }
}

module.exports = new InventoryService();
