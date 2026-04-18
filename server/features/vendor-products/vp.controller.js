const vpService = require('./vp.service');

const vpController = {
    async getAll(req, res, next) {
        try {
            const items = await vpService.getAll(req.query);
            res.json({ success: true, data: items, count: items.length });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const item = await vpService.getById(req.params.id);
            res.json({ success: true, data: item });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const item = await vpService.create(req.body);
            res.status(201).json({ success: true, data: item });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const item = await vpService.update(req.params.id, req.body);
            res.json({ success: true, data: item });
        } catch (err) { next(err); }
    },

    async delete(req, res, next) {
        try {
            const result = await vpService.delete(req.params.id);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    }
};

module.exports = vpController;
