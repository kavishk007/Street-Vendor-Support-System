const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validator');
const productController = require('./product.controller');

router.get('/', productController.getAll);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getById);

router.post('/',
    body('product_name').trim().notEmpty().withMessage('Product name is required'),
    body('category').optional().trim(),
    validate,
    productController.create
);

router.put('/:id',
    body('product_name').trim().notEmpty().withMessage('Product name is required'),
    validate,
    productController.update
);

router.delete('/:id', productController.delete);

module.exports = router;
