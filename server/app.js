const express = require('express');
const cors = require('cors');
const path = require('path');

// Route imports
const vendorRoutes = require('./features/vendors/vendor.routes');
const productRoutes = require('./features/products/product.routes');
const vpRoutes = require('./features/vendor-products/vp.routes');
const customerRoutes = require('./features/customers/customer.routes');
const orderRoutes = require('./features/orders/order.routes');
const inventoryRoutes = require('./features/inventory/inventory.routes');
const authRoutes = require('./features/auth/auth.routes');
const paymentRoutes = require('./features/payments/payment.routes');
const vdashRoutes = require('./features/vendor-dashboard/vdash.routes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// ── Middleware ──
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static files ──
app.use(express.static(path.join(__dirname, '..', 'public')));

// ── API Routes ──
app.use('/api/vendors', vendorRoutes);
app.use('/api/products', productRoutes);
app.use('/api/vendor-products', vpRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/vendor-dashboard', vdashRoutes);

// ── Health check ──
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Serve frontend pages ──
const pages = ['catalog', 'vendor', 'cart', 'orders', 'dashboard', 'admin', 'login', 'checkout', 'my-orders', 'my-account', 'vendor-portal'];
pages.forEach(page => {
    app.get(`/${page}`, (req, res) => {
        res.sendFile(path.join(__dirname, '..', 'public', `${page}.html`));
    });
});

// ── Fallback to index ──
app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
        res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
    }
});

// ── Error handler (must be last) ──
app.use(errorHandler);

module.exports = app;
