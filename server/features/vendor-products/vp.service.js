const pool = require('../../config/db');
const { AppError } = require('../../middleware/errorHandler');

class VendorProductService {
    async getAll(filters = {}) {
        let query = `
            SELECT vp.vendor_product_id, vp.price, vp.availability_status,
                   v.vendor_id, v.vendor_name,
                   p.product_id, p.product_name, p.description, p.category, p.image_url,
                   COALESCE(i.stock_quantity, 0) AS stock_quantity
        `;

        if (filters.lat && filters.lng) {
            // Haversine formula to compute distance in km
            query += `, (6371 * acos(cos(radians(${parseFloat(filters.lat)})) * cos(radians(v.latitude)) * cos(radians(v.longitude) - radians(${parseFloat(filters.lng)})) + sin(radians(${parseFloat(filters.lat)})) * sin(radians(v.latitude)))) AS distance`;
        } else {
            query += `, 0 AS distance`;
        }

        query += `
            FROM vendor_product vp
            JOIN vendors v ON vp.vendor_id = v.vendor_id
            JOIN products p ON vp.product_id = p.product_id
            LEFT JOIN inventory i ON vp.vendor_product_id = i.vendor_product_id
        `;
        const params = [];
        const conditions = [];

        if (filters.vendor_id) {
            conditions.push('vp.vendor_id = ?');
            params.push(filters.vendor_id);
        }
        if (filters.product_id) {
            conditions.push('vp.product_id = ?');
            params.push(filters.product_id);
        }
        if (filters.available === 'true') {
            conditions.push("vp.availability_status = 'available'");
        }
        if (filters.category) {
            conditions.push('p.category = ?');
            params.push(filters.category);
        }
        if (filters.min_price) {
            conditions.push('vp.price >= ?');
            params.push(parseFloat(filters.min_price));
        }
        if (filters.max_price) {
            conditions.push('vp.price <= ?');
            params.push(parseFloat(filters.max_price));
        }
        if (filters.search) {
            conditions.push('(p.product_name LIKE ? OR v.vendor_name LIKE ?)');
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        if (conditions.length > 0) {
            query += ' WHERE ' + conditions.join(' AND ');
        }

        const sortMap = {
            'price_asc': 'vp.price ASC',
            'price_desc': 'vp.price DESC',
            'name': 'p.product_name ASC',
            'vendor': 'v.vendor_name ASC',
            'distance': 'distance ASC'
        };
        query += ' ORDER BY ' + (sortMap[filters.sort] || 'p.product_name ASC');

        if (filters.limit) {
            query += ' LIMIT ?';
            params.push(parseInt(filters.limit));
        }

        const [rows] = await pool.query(query, params);
        return rows;
    }

    async getById(id) {
        const [rows] = await pool.query(`
            SELECT vp.*, v.vendor_name, p.product_name, p.description, p.category, p.image_url,
                   COALESCE(i.stock_quantity, 0) AS stock_quantity
            FROM vendor_product vp
            JOIN vendors v ON vp.vendor_id = v.vendor_id
            JOIN products p ON vp.product_id = p.product_id
            LEFT JOIN inventory i ON vp.vendor_product_id = i.vendor_product_id
            WHERE vp.vendor_product_id = ?
        `, [id]);
        if (rows.length === 0) throw new AppError('Vendor-Product mapping not found', 404);
        return rows[0];
    }

    async create(data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            const [result] = await conn.query(
                'INSERT INTO vendor_product (vendor_id, product_id, price, availability_status) VALUES (?, ?, ?, ?)',
                [data.vendor_id, data.product_id, data.price, data.availability_status || 'available']
            );
            const vpId = result.insertId;

            // Auto-create inventory record
            await conn.query(
                'INSERT INTO inventory (vendor_product_id, stock_quantity) VALUES (?, ?)',
                [vpId, data.stock_quantity || 0]
            );

            await conn.commit();
            return this.getById(vpId);
        } catch (err) {
            await conn.rollback();
            if (err.code === 'ER_DUP_ENTRY') {
                throw new AppError('This vendor already sells this product', 409);
            }
            throw err;
        } finally {
            conn.release();
        }
    }

    async update(id, data) {
        const updates = [];
        const params = [];

        if (data.price !== undefined) { updates.push('price = ?'); params.push(data.price); }
        if (data.availability_status) { updates.push('availability_status = ?'); params.push(data.availability_status); }

        if (updates.length === 0) throw new AppError('No fields to update', 400);

        params.push(id);
        const [result] = await pool.query(
            `UPDATE vendor_product SET ${updates.join(', ')} WHERE vendor_product_id = ?`,
            params
        );
        if (result.affectedRows === 0) throw new AppError('Vendor-Product mapping not found', 404);
        return this.getById(id);
    }

    async delete(id) {
        const [result] = await pool.query('DELETE FROM vendor_product WHERE vendor_product_id = ?', [id]);
        if (result.affectedRows === 0) throw new AppError('Vendor-Product mapping not found', 404);
        return { message: 'Vendor-Product mapping deleted' };
    }
}

module.exports = new VendorProductService();
