const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validator');
const authController = require('./auth.controller');
const { authenticate, authorize } = require('../../middleware/auth');

// ── Public Auth ──
router.post('/register',
    body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('full_name').optional().trim(),
    body('phone').optional().trim(),
    body('role').optional().isIn(['customer', 'vendor']).withMessage('Role must be customer or vendor'),
    body('shop_name').optional().trim(),
    validate,
    authController.register
);

router.post('/login',
    body('login').trim().notEmpty().withMessage('Username or email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate,
    authController.login
);

router.post('/google',
    body('email').isEmail().withMessage('Valid email is required'),
    body('full_name').optional().trim(),
    body('name').optional().trim(),
    body('role').optional().isIn(['customer', 'vendor']),
    validate,
    authController.googleAuth
);

// ── Protected ──
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);

module.exports = router;
