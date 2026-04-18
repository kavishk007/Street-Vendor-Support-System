const pool = require('../../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { AppError } = require('../../middleware/errorHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'streetbite_secret_key_2026';
const JWT_EXPIRES = '7d';

class AuthService {
    async register(data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // Check if username or email already exists
            const [existing] = await conn.query(
                'SELECT user_id FROM users WHERE username = ? OR email = ?',
                [data.username, data.email]
            );
            if (existing.length > 0) {
                throw new AppError('Username or email already exists', 409);
            }

            // Hash password
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(data.password, salt);

            const role = data.role || 'customer';
            let customerId = null;
            let vendorId = null;

            if (role === 'vendor') {
                // Create vendor record
                const shopName = data.shop_name || data.full_name || data.username;
                const [vendorResult] = await conn.query(
                    'INSERT INTO vendors (vendor_name) VALUES (?)',
                    [shopName]
                );
                vendorId = vendorResult.insertId;

                // Add contact if provided
                if (data.phone) {
                    await conn.query(
                        'INSERT INTO vendor_contact (vendor_id, contact_number) VALUES (?, ?)',
                        [vendorId, data.phone]
                    );
                }

                // Also create a customer record (vendors can also be buyers)
                const [customerResult] = await conn.query(
                    'INSERT INTO customers (user_id, full_name, email, phone) VALUES (?, ?, ?, ?)',
                    [data.username, data.full_name || data.username, data.email, data.phone || null]
                );
                customerId = customerResult.insertId;
            } else {
                // Customer registration
                const [customerResult] = await conn.query(
                    'INSERT INTO customers (user_id, full_name, email, phone) VALUES (?, ?, ?, ?)',
                    [data.username, data.full_name || data.username, data.email, data.phone || null]
                );
                customerId = customerResult.insertId;
            }

            // Create user record
            const [userResult] = await conn.query(
                'INSERT INTO users (username, email, password_hash, full_name, role, customer_id, vendor_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [data.username, data.email, passwordHash, data.full_name || data.username, role, customerId, vendorId]
            );

            // If address provided, add it
            if (data.address) {
                await conn.query(
                    'INSERT INTO address (customer_id, address_label, address_details, city, state, pincode) VALUES (?, ?, ?, ?, ?, ?)',
                    [customerId, 'Home', data.address, data.city || null, data.state || null, data.pincode || null]
                );
            }

            await conn.commit();

            const user = {
                user_id: userResult.insertId,
                username: data.username,
                email: data.email,
                full_name: data.full_name || data.username,
                role,
                customer_id: customerId,
                vendor_id: vendorId
            };

            const token = this.generateToken(user);
            return { user, token };

        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async googleAuth(data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // Check if user already exists by email
            const [existingUsers] = await conn.query(
                'SELECT * FROM users WHERE email = ?',
                [data.email]
            );

            if (existingUsers.length > 0) {
                // Login existing user
                const user = existingUsers[0];
                const userData = {
                    user_id: user.user_id,
                    username: user.username,
                    email: user.email,
                    full_name: user.full_name,
                    role: user.role,
                    customer_id: user.customer_id,
                    vendor_id: user.vendor_id
                };
                await conn.commit();
                const token = this.generateToken(userData);
                return { user: userData, token, isNew: false };
            }

            // Register new user from Google
            const username = data.email.split('@')[0] + '_g';
            const role = data.role || 'customer';

            let customerId = null;
            let vendorId = null;

            // Create customer record
            const [customerResult] = await conn.query(
                'INSERT INTO customers (user_id, full_name, email, phone) VALUES (?, ?, ?, ?)',
                [username, data.full_name || data.name, data.email, null]
            );
            customerId = customerResult.insertId;

            if (role === 'vendor') {
                const [vendorResult] = await conn.query(
                    'INSERT INTO vendors (vendor_name) VALUES (?)',
                    [data.shop_name || data.full_name || data.name]
                );
                vendorId = vendorResult.insertId;
            }

            // Create user with random password (Google users won't use password)
            const randomPass = require('crypto').randomBytes(32).toString('hex');
            const salt = await bcrypt.genSalt(10);
            const passwordHash = await bcrypt.hash(randomPass, salt);

            const [userResult] = await conn.query(
                'INSERT INTO users (username, email, password_hash, full_name, role, customer_id, vendor_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [username, data.email, passwordHash, data.full_name || data.name, role, customerId, vendorId]
            );

            await conn.commit();

            const user = {
                user_id: userResult.insertId,
                username,
                email: data.email,
                full_name: data.full_name || data.name,
                role,
                customer_id: customerId,
                vendor_id: vendorId
            };

            const token = this.generateToken(user);
            return { user, token, isNew: true };

        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async login(credentials) {
        const [users] = await pool.query(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            [credentials.login, credentials.login]
        );

        if (users.length === 0) {
            throw new AppError('Invalid credentials', 401);
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(credentials.password, user.password_hash);

        if (!isMatch) {
            throw new AppError('Invalid credentials', 401);
        }

        const userData = {
            user_id: user.user_id,
            username: user.username,
            email: user.email,
            full_name: user.full_name,
            role: user.role,
            customer_id: user.customer_id,
            vendor_id: user.vendor_id
        };

        const token = this.generateToken(userData);
        return { user: userData, token };
    }

    async getProfile(userId) {
        const [users] = await pool.query(
            `SELECT u.user_id, u.username, u.email, u.full_name, u.role, u.customer_id, u.vendor_id, u.created_at,
                    c.phone
             FROM users u
             LEFT JOIN customers c ON u.customer_id = c.customer_id
             WHERE u.user_id = ?`,
            [userId]
        );

        if (users.length === 0) throw new AppError('User not found', 404);

        const user = users[0];

        // Get addresses if customer
        if (user.customer_id) {
            const [addresses] = await pool.query(
                'SELECT * FROM address WHERE customer_id = ?',
                [user.customer_id]
            );
            user.addresses = addresses;
        }

        // Get vendor details if vendor
        if (user.vendor_id) {
            const [vendors] = await pool.query(
                'SELECT * FROM vendors WHERE vendor_id = ?',
                [user.vendor_id]
            );
            if (vendors.length > 0) user.vendor = vendors[0];
        }

        return user;
    }

    async updateProfile(userId, data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            if (data.full_name || data.email) {
                const updates = [];
                const params = [];
                if (data.full_name) { updates.push('full_name = ?'); params.push(data.full_name); }
                if (data.email) { updates.push('email = ?'); params.push(data.email); }
                params.push(userId);
                await conn.query(`UPDATE users SET ${updates.join(', ')} WHERE user_id = ?`, params);
            }

            // Also update the linked customer
            const [user] = await conn.query('SELECT customer_id, vendor_id FROM users WHERE user_id = ?', [userId]);
            if (user.length > 0 && user[0].customer_id) {
                const cusUpdates = [];
                const cusParams = [];
                if (data.full_name) { cusUpdates.push('full_name = ?'); cusParams.push(data.full_name); }
                if (data.email) { cusUpdates.push('email = ?'); cusParams.push(data.email); }
                if (data.phone) { cusUpdates.push('phone = ?'); cusParams.push(data.phone); }
                if (cusUpdates.length > 0) {
                    cusParams.push(user[0].customer_id);
                    await conn.query(`UPDATE customers SET ${cusUpdates.join(', ')} WHERE customer_id = ?`, cusParams);
                }
            }

            // Update vendor name if vendor and shop_name provided
            if (user.length > 0 && user[0].vendor_id && data.shop_name) {
                await conn.query('UPDATE vendors SET vendor_name = ? WHERE vendor_id = ?', [data.shop_name, user[0].vendor_id]);
            }

            await conn.commit();
            return this.getProfile(userId);
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    generateToken(user) {
        return jwt.sign(
            { user_id: user.user_id, username: user.username, role: user.role, customer_id: user.customer_id, vendor_id: user.vendor_id },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES }
        );
    }
}

module.exports = new AuthService();
