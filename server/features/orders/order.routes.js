const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validator');
const orderController = require('./order.controller');

router.get('/', orderController.getAll);
router.get('/:id', orderController.getById);

router.post('/',
    body('customer_id').isInt().withMessage('Customer ID is required'),
    body('address_id').isInt().withMessage('Address ID is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('items.*.vendor_product_id').isInt().withMessage('Each item needs a vendor_product_id'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    validate,
    orderController.create
);

router.patch('/:id/status',
    body('status').notEmpty().withMessage('Status is required'),
    validate,
    orderController.updateStatus
);

module.exports = router;
