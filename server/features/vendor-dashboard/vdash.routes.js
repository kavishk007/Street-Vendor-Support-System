const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validator');
const vdashController = require('./vdash.controller');
const { authenticate, authorize } = require('../../middleware/auth');

// All routes require vendor auth
router.use(authenticate, authorize('vendor'));

router.get('/stats', vdashController.getStats);
router.get('/products', vdashController.getProducts);

router.post('/products',
    body('product_name').trim().notEmpty().withMessage('Product name is required'),
    body('price').isFloat({ min: 0.01 }).withMessage('Price must be positive'),
    body('category').optional().trim(),
    body('description').optional().trim(),
    body('stock_quantity').optional().isInt({ min: 0 }),
    validate,
    vdashController.addProduct
);

router.put('/products/:vpId',
    body('price').optional().isFloat({ min: 0 }),
    body('stock_quantity').optional().isInt({ min: 0 }),
    body('availability_status').optional().isIn(['available', 'unavailable']),
    validate,
    vdashController.updateProduct
);

router.delete('/products/:vpId', vdashController.deleteProduct);

router.get('/orders', vdashController.getOrders);
router.patch('/orders/:orderId/status',
    body('status').isIn(['confirmed', 'preparing', 'shipped', 'delivered']).withMessage('Invalid status'),
    validate,
    vdashController.updateOrderStatus
);

router.get('/earnings', vdashController.getEarnings);

module.exports = router;
