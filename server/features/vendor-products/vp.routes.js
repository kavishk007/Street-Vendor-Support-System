const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validator');
const vpController = require('./vp.controller');

router.get('/', vpController.getAll);
router.get('/:id', vpController.getById);

router.post('/',
    body('vendor_id').isInt().withMessage('Vendor ID must be an integer'),
    body('product_id').isInt().withMessage('Product ID must be an integer'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('availability_status').optional().isIn(['available', 'unavailable']),
    body('stock_quantity').optional().isInt({ min: 0 }),
    validate,
    vpController.create
);

router.put('/:id',
    body('price').optional().isFloat({ min: 0 }),
    body('availability_status').optional().isIn(['available', 'unavailable']),
    validate,
    vpController.update
);

router.delete('/:id', vpController.delete);

module.exports = router;
