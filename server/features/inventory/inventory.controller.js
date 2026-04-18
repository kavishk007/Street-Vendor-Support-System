const inventoryService = require('./inventory.service');

const inventoryController = {
    async getAll(req, res, next) {
        try {
            const inventory = await inventoryService.getAll(req.query);
            res.json({ success: true, data: inventory });
        } catch (err) { next(err); }
    },

    async updateStock(req, res, next) {
        try {
            const result = await inventoryService.updateStock(req.params.vpId, req.body.stock_quantity);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async getDashboardStats(req, res, next) {
        try {
            const stats = await inventoryService.getDashboardStats();
            res.json({ success: true, data: stats });
        } catch (err) { next(err); }
    }
};

module.exports = inventoryController;
