const pool = require('../../config/db');
const { AppError } = require('../../middleware/errorHandler');

class PaymentService {
    async createPayment(data) {
        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // Generate transaction ref
            const txnRef = `TXN_NB_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

            // Create payment record
            const [result] = await conn.query(
                `INSERT INTO payments (order_id, customer_id, amount, payment_method, payment_status, transaction_ref) 
                 VALUES (?, ?, ?, ?, 'processing', ?)`,
                [data.order_id, data.customer_id, data.amount, data.payment_method, txnRef]
            );

            // Simulate payment processing (in production, this would call payment gateway)
            const paymentSuccess = data.payment_method === 'cod' ? true : Math.random() > 0.05; // 95% success rate

            if (paymentSuccess) {
                await conn.query(
                    `UPDATE payments SET payment_status = 'completed', paid_at = NOW() WHERE payment_id = ?`,
                    [result.insertId]
                );

                // Update order status to confirmed
                await conn.query(
                    `UPDATE orders SET status = 'confirmed' WHERE order_id = ?`,
                    [data.order_id]
                );

                // Create vendor earnings entries
                const [orderItems] = await conn.query(
                    `SELECT oi.vendor_product_id, oi.quantity, oi.unit_price, vp.vendor_id
                     FROM order_item oi
                     JOIN vendor_product vp ON oi.vendor_product_id = vp.vendor_product_id
                     WHERE oi.order_id = ?`,
                    [data.order_id]
                );

                // Group earnings by vendor
                const vendorAmounts = {};
                orderItems.forEach(item => {
                    const vid = item.vendor_id;
                    vendorAmounts[vid] = (vendorAmounts[vid] || 0) + (item.quantity * item.unit_price);
                });

                for (const [vendorId, amount] of Object.entries(vendorAmounts)) {
                    await conn.query(
                        `INSERT INTO vendor_earnings (vendor_id, order_id, amount, status) VALUES (?, ?, ?, 'pending')`,
                        [vendorId, data.order_id, amount]
                    );
                }

                await conn.commit();
                return {
                    payment_id: result.insertId,
                    transaction_ref: txnRef,
                    status: 'completed',
                    amount: data.amount,
                    method: data.payment_method
                };
            } else {
                await conn.query(
                    `UPDATE payments SET payment_status = 'failed' WHERE payment_id = ?`,
                    [result.insertId]
                );
                await conn.commit();
                throw new AppError('Payment failed. Please try again.', 402);
            }
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    }

    async getPaymentsByCustomer(customerId) {
        const [payments] = await pool.query(
            `SELECT p.*, o.order_date, o.status as order_status, o.total_amount as order_total
             FROM payments p
             JOIN orders o ON p.order_id = o.order_id
             WHERE p.customer_id = ?
             ORDER BY p.created_at DESC`,
            [customerId]
        );
        return payments;
    }

    async getPaymentByOrder(orderId) {
        const [payments] = await pool.query(
            `SELECT * FROM payments WHERE order_id = ? ORDER BY created_at DESC LIMIT 1`,
            [orderId]
        );
        return payments[0] || null;
    }
}

module.exports = new PaymentService();
