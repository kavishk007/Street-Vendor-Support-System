const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validator');
const customerController = require('./customer.controller');

router.get('/', customerController.getAll);
router.get('/:id', customerController.getById);

router.post('/',
    body('user_id').trim().notEmpty().withMessage('User ID is required'),
    body('full_name').optional().trim(),
    body('email').optional().isEmail().withMessage('Invalid email'),
    validate,
    customerController.create
);

router.put('/:id',
    body('full_name').optional().trim(),
    body('email').optional().isEmail(),
    validate,
    customerController.update
);

router.delete('/:id', customerController.delete);

// Address sub-routes
router.post('/:id/addresses',
    customerController.addAddress
);

router.delete('/:id/addresses/:addressId', customerController.deleteAddress);

module.exports = router;
