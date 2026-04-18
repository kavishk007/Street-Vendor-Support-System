const vdashService = require('./vdash.service');

const vdashController = {
    async getStats(req, res, next) {
        try {
            const stats = await vdashService.getStats(req.user.vendor_id);
            res.json({ success: true, data: stats });
        } catch (err) { next(err); }
    },

    async getProducts(req, res, next) {
        try {
            const products = await vdashService.getProducts(req.user.vendor_id);
            res.json({ success: true, data: products });
        } catch (err) { next(err); }
    },

    async addProduct(req, res, next) {
        try {
            const result = await vdashService.addProduct(req.user.vendor_id, req.body);
            res.status(201).json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async updateProduct(req, res, next) {
        try {
            const result = await vdashService.updateProduct(req.user.vendor_id, req.params.vpId, req.body);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async deleteProduct(req, res, next) {
        try {
            const result = await vdashService.deleteProduct(req.user.vendor_id, req.params.vpId);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async getOrders(req, res, next) {
        try {
            const orders = await vdashService.getOrders(req.user.vendor_id);
            res.json({ success: true, data: orders });
        } catch (err) { next(err); }
    },

    async getEarnings(req, res, next) {
        try {
            const earnings = await vdashService.getEarnings(req.user.vendor_id);
            res.json({ success: true, data: earnings });
        } catch (err) { next(err); }
    },

    async updateOrderStatus(req, res, next) {
        try {
            const result = await vdashService.updateOrderStatus(req.user.vendor_id, req.params.orderId, req.body.status);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    }
};

module.exports = vdashController;
