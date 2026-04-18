const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validator');
const vendorController = require('./vendor.controller');

router.get('/', vendorController.getAll);
router.get('/:id', vendorController.getById);

router.post('/',
    body('vendor_name').trim().notEmpty().withMessage('Vendor name is required'),
    body('contacts').optional().isArray().withMessage('Contacts must be an array'),
    validate,
    vendorController.create
);

router.put('/:id',
    body('vendor_name').trim().notEmpty().withMessage('Vendor name is required'),
    body('contacts').optional().isArray().withMessage('Contacts must be an array'),
    validate,
    vendorController.update
);

router.delete('/:id', vendorController.delete);

module.exports = router;
