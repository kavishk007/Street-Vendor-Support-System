const pool = require('../../config/db');
const { AppError } = require('../../middleware/errorHandler');

class VendorService {
    async getAll() {
        const [rows] = await pool.query(`
            SELECT v.*, GROUP_CONCAT(vc.contact_number) AS contacts
            FROM vendors v
            LEFT JOIN vendor_contact vc ON v.vendor_id = vc.vendor_id
            GROUP BY v.vendor_id
            ORDER BY v.vendor_name
        `);
        return rows.map(r => ({
            ...r,
            contacts: r.contacts ? r.contacts.split(',') : []
        }));
    }

    async getById(id) {
        const [rows] = await pool.query(`
            SELECT v.*, GROUP_CONCAT(vc.contact_number) AS contacts
            FROM vendors v
            LEFT JOIN vendor_contact vc ON v.vendor_id = vc.vendor_id
            WHERE v.vendor_id = ?
            GROUP BY v.vendor_id
        `, [id]);

        if (rows.length === 0) throw new AppError('Vendor not found', 404);

        const vendor = {
            ...rows[0],
            contacts: rows[0].contacts ? rows[0].contacts.split(',') : []
        };

        // Get vendor's products
        const [products] = await pool.query(`
            SELECT vp.vendor_product_id, vp.price, vp.availability_status,
                   p.product_id, p.product_name, p.description, p.category, p.image_url,
                   COALESCE(i.stock_quantity, 0) AS stock_quantity
            FROM vendor_product vp
            JOIN products p ON vp.product_id = p.product_id
            LEFT JOIN inventory i ON vp.vendor_product_id = i.vendor_product_id
            WHERE vp.vendor_id = ?
            ORDER BY p.product_name
        `, [id]);

        vendor.products = products;
        return vendor;
    }

    async create(data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            const [result] = await conn.query(
                'INSERT INTO vendors (vendor_name) VALUES (?)',
                [data.vendor_name]
            );
            const vendorId = result.insertId;

            if (data.contacts && data.contacts.length > 0) {
                const contactValues = data.contacts.map(c => [vendorId, c]);
                await conn.query(
                    'INSERT INTO vendor_contact (vendor_id, contact_number) VALUES ?',
                    [contactValues]
                );
            }

            await conn.commit();
            return this.getById(vendorId);
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async update(id, data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            await conn.query(
                'UPDATE vendors SET vendor_name = ? WHERE vendor_id = ?',
                [data.vendor_name, id]
            );

            if (data.contacts) {
                await conn.query('DELETE FROM vendor_contact WHERE vendor_id = ?', [id]);
                if (data.contacts.length > 0) {
                    const contactValues = data.contacts.map(c => [id, c]);
                    await conn.query(
                        'INSERT INTO vendor_contact (vendor_id, contact_number) VALUES ?',
                        [contactValues]
                    );
                }
            }

            await conn.commit();
            return this.getById(id);
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async delete(id) {
        const [result] = await pool.query('DELETE FROM vendors WHERE vendor_id = ?', [id]);
        if (result.affectedRows === 0) throw new AppError('Vendor not found', 404);
        return { message: 'Vendor deleted successfully' };
    }
}

module.exports = new VendorService();
