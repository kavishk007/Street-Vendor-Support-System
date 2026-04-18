const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validator');
const inventoryController = require('./inventory.controller');

router.get('/', inventoryController.getAll);
router.get('/dashboard', inventoryController.getDashboardStats);

router.put('/:vpId',
    body('stock_quantity').isInt({ min: 0 }).withMessage('Stock quantity must be >= 0'),
    validate,
    inventoryController.updateStock
);

module.exports = router;
