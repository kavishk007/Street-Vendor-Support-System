const productService = require('./product.service');

const productController = {
    async getAll(req, res, next) {
        try {
            const filters = {
                category: req.query.category,
                search: req.query.search
            };
            const products = await productService.getAll(filters);
            res.json({ success: true, data: products });
        } catch (err) { next(err); }
    },

    async getById(req, res, next) {
        try {
            const product = await productService.getById(req.params.id);
            res.json({ success: true, data: product });
        } catch (err) { next(err); }
    },

    async create(req, res, next) {
        try {
            const product = await productService.create(req.body);
            res.status(201).json({ success: true, data: product });
        } catch (err) { next(err); }
    },

    async update(req, res, next) {
        try {
            const product = await productService.update(req.params.id, req.body);
            res.json({ success: true, data: product });
        } catch (err) { next(err); }
    },

    async delete(req, res, next) {
        try {
            const result = await productService.delete(req.params.id);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async getCategories(req, res, next) {
        try {
            const categories = await productService.getCategories();
            res.json({ success: true, data: categories });
        } catch (err) { next(err); }
    }
};

module.exports = productController;
