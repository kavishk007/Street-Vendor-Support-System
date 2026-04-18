const paymentService = require('./payment.service');

const paymentController = {
    async create(req, res, next) {
        try {
            const result = await paymentService.createPayment(req.body);
            res.status(201).json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async getByCustomer(req, res, next) {
        try {
            const customerId = req.params.customerId || req.user.customer_id;
            const payments = await paymentService.getPaymentsByCustomer(customerId);
            res.json({ success: true, data: payments });
        } catch (err) { next(err); }
    },

    async getByOrder(req, res, next) {
        try {
            const payment = await paymentService.getPaymentByOrder(req.params.orderId);
            res.json({ success: true, data: payment });
        } catch (err) { next(err); }
    }
};

module.exports = paymentController;
