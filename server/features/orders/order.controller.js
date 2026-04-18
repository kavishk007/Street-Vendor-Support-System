const orderService = require('./order.service');

const orderController = {
    async getAll(req, res, next) {
        try {
            const orders = await orderService.getAll(req.query);
            res.json({ success: true, data: orders });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const order = await orderService.getById(req.params.id);
            res.json({ success: true, data: order });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const order = await orderService.create(req.body);
            res.status(201).json({ success: true, data: order });
        } catch (err) { next(err); }
    },

    async updateStatus(req, res, next) {
        try {
            const order = await orderService.updateStatus(req.params.id, req.body.status);
            res.json({ success: true, data: order });
        } catch (err) { next(err); }
    }
};

module.exports = orderController;
