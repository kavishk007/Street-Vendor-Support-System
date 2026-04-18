const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validator');
const paymentController = require('./payment.controller');
const { authenticate } = require('../../middleware/auth');

router.post('/',
    authenticate,
    body('order_id').isInt().withMessage('Order ID is required'),
    body('customer_id').isInt().withMessage('Customer ID is required'),
    body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be positive'),
    body('payment_method').isIn(['upi', 'card', 'netbanking', 'wallet', 'cod']).withMessage('Invalid payment method'),
    validate,
    paymentController.create
);

router.get('/customer/:customerId', authenticate, paymentController.getByCustomer);
router.get('/my', authenticate, paymentController.getByCustomer);
router.get('/order/:orderId', authenticate, paymentController.getByOrder);

module.exports = router;
