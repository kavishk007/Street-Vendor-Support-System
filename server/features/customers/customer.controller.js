const customerService = require('./customer.service');

const customerController = {
    async getAll(req, res, next) {
        try {
            const customers = await customerService.getAll();
            res.json({ success: true, data: customers });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const customer = await customerService.getById(req.params.id);
            res.json({ success: true, data: customer });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const customer = await customerService.create(req.body);
            res.status(201).json({ success: true, data: customer });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const customer = await customerService.update(req.params.id, req.body);
            res.json({ success: true, data: customer });
        } catch (err) { next(err); }
    },

    async delete(req, res, next) {
        try {
            const result = await customerService.delete(req.params.id);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async addAddress(req, res, next) {
        try {
            const address = await customerService.addAddress(req.params.id, req.body);
            res.status(201).json({ success: true, data: address });
        } catch (err) { next(err); }
    },

    async deleteAddress(req, res, next) {
        try {
            const result = await customerService.deleteAddress(req.params.addressId);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    }
};

module.exports = customerController;
