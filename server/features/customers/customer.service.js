const pool = require('../../config/db');
const { AppError } = require('../../middleware/errorHandler');

class CustomerService {
    async getAll() {
        const [rows] = await pool.query(`
            SELECT c.*, COUNT(a.address_id) AS address_count
            FROM customers c
            LEFT JOIN address a ON c.customer_id = a.customer_id
            GROUP BY c.customer_id
            ORDER BY c.full_name
        `);
        return rows;
    }

    async getById(id) {
        const [rows] = await pool.query('SELECT * FROM customers WHERE customer_id = ?', [id]);
        if (rows.length === 0) throw new AppError('Customer not found', 404);

        const [addresses] = await pool.query(
            'SELECT * FROM address WHERE customer_id = ? ORDER BY address_label',
            [id]
        );

        const [orders] = await pool.query(`
            SELECT o.order_id, o.order_date, o.status, o.total_amount,
                   a.address_details, a.city
            FROM orders o
            JOIN address a ON o.address_id = a.address_id
            WHERE o.customer_id = ?
            ORDER BY o.order_date DESC
            LIMIT 10
        `, [id]);

        return { ...rows[0], addresses, recent_orders: orders };
    }

    async create(data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            const [result] = await conn.query(
                'INSERT INTO customers (user_id, full_name, email, phone) VALUES (?, ?, ?, ?)',
                [data.user_id, data.full_name || null, data.email || null, data.phone || null]
            );
            const customerId = result.insertId;

            if (data.address) {
                await conn.query(
                    'INSERT INTO address (customer_id, address_label, address_details, city, state, pincode) VALUES (?, ?, ?, ?, ?, ?)',
                    [customerId, data.address.label || 'Home', data.address.details, data.address.city || null, data.address.state || null, data.address.pincode || null]
                );
            }

            await conn.commit();
            return this.getById(customerId);
        } catch (err) {
            await conn.rollback();
            if (err.code === 'ER_DUP_ENTRY') throw new AppError('User ID already exists', 409);
            throw err;
        } finally {
            conn.release();
        }
    }

    async update(id, data) {
        const [result] = await pool.query(
            'UPDATE customers SET full_name = ?, email = ?, phone = ? WHERE customer_id = ?',
            [data.full_name, data.email, data.phone, id]
        );
        if (result.affectedRows === 0) throw new AppError('Customer not found', 404);
        return this.getById(id);
    }

    async delete(id) {
        const [result] = await pool.query('DELETE FROM customers WHERE customer_id = ?', [id]);
        if (result.affectedRows === 0) throw new AppError('Customer not found', 404);
        return { message: 'Customer deleted successfully' };
    }

    // Address sub-operations
    async addAddress(customerId, data) {
        const [check] = await pool.query('SELECT customer_id FROM customers WHERE customer_id = ?', [customerId]);
        if (check.length === 0) throw new AppError('Customer not found', 404);

        const addressDetails = data.address_details || data.details;
        if (!addressDetails) throw new AppError('Address details are required', 400);

        const [result] = await pool.query(
            'INSERT INTO address (customer_id, address_label, address_details, city, state, pincode) VALUES (?, ?, ?, ?, ?, ?)',
            [customerId, data.address_label || data.label || 'Home', addressDetails, data.city || null, data.state || null, data.pincode || null]
        );
        return { address_id: result.insertId, ...data };
    }

    async deleteAddress(addressId) {
        const [result] = await pool.query('DELETE FROM address WHERE address_id = ?', [addressId]);
        if (result.affectedRows === 0) throw new AppError('Address not found', 404);
        return { message: 'Address deleted' };
    }
}

module.exports = new CustomerService();
