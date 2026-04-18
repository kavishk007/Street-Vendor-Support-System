const pool = require('../../config/db');
const { AppError } = require('../../middleware/errorHandler');

class ProductService {
    async getAll(filters = {}) {
        let query = 'SELECT * FROM products';
        const params = [];
        const conditions = [];

        if (filters.category) {
            conditions.push('category = ?');
            params.push(filters.category);
        }
        if (filters.search) {
            conditions.push('(product_name LIKE ? OR description LIKE ?)');
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }
        query += ' ORDER BY product_name';

        const [rows] = await pool.query(query, params);
        return rows;
    }

    async getById(id) {
        const [rows] = await pool.query('SELECT * FROM products WHERE product_id = ?', [id]);
        if (rows.length === 0) throw new AppError('Product not found', 404);

        // Get vendors selling this product
        const [vendors] = await pool.query(`
            SELECT vp.vendor_product_id, vp.price, vp.availability_status,
                   v.vendor_id, v.vendor_name,
                   COALESCE(i.stock_quantity, 0) AS stock_quantity
            FROM vendor_product vp
            JOIN vendors v ON vp.vendor_id = v.vendor_id
            LEFT JOIN inventory i ON vp.vendor_product_id = i.vendor_product_id
            WHERE vp.product_id = ?
            ORDER BY vp.price ASC
        `, [id]);

        return { ...rows[0], vendors };
    }

    async create(data) {
        const [result] = await pool.query(
            'INSERT INTO products (product_name, description, category, image_url) VALUES (?, ?, ?, ?)',
            [data.product_name, data.description || null, data.category || null, data.image_url || null]
        );
        return this.getById(result.insertId);
    }

    async update(id, data) {
        const [result] = await pool.query(
            'UPDATE products SET product_name = ?, description = ?, category = ?, image_url = ? WHERE product_id = ?',
            [data.product_name, data.description || null, data.category || null, data.image_url || null, id]
        );
        if (result.affectedRows === 0) throw new AppError('Product not found', 404);
        return this.getById(id);
    }

    async delete(id) {
        const [result] = await pool.query('DELETE FROM products WHERE product_id = ?', [id]);
        if (result.affectedRows === 0) throw new AppError('Product not found', 404);
        return { message: 'Product deleted successfully' };
    }

    async getCategories() {
        const [rows] = await pool.query('SELECT DISTINCT category FROM products WHERE category IS NOT NULL ORDER BY category');
        return rows.map(r => r.category);
    }
}

module.exports = new ProductService();
