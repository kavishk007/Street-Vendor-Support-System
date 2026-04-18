const vendorService = require('./vendor.service');

const vendorController = {
    async getAll(req, res, next) {
        try {
            const vendors = await vendorService.getAll();
            res.json({ success: true, data: vendors });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const vendor = await vendorService.getById(req.params.id);
            res.json({ success: true, data: vendor });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const vendor = await vendorService.create(req.body);
            res.status(201).json({ success: true, data: vendor });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const vendor = await vendorService.update(req.params.id, req.body);
            res.json({ success: true, data: vendor });
        } catch (err) { next(err); }
    },

    async delete(req, res, next) {
        try {
            const result = await vendorService.delete(req.params.id);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    }
};

module.exports = vendorController;
