// ============================================================
// GaliKart — API Client, Auth, Cart, Utils
// ============================================================

const API = {
    BASE_URL: '/api',

    async request(endpoint, options = {}) {
        const url = `${this.BASE_URL}${endpoint}`;
        const config = {
            headers: { 'Content-Type': 'application/json' },
            ...options
        };

        // Auto-attach auth token
        const token = Auth.getToken();
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    Auth.clearLocal();
                }
                throw new Error(data.error || `HTTP ${response.status}`);
            }
            return data;
        } catch (err) {
            console.error(`API Error [${endpoint}]:`, err.message);
            throw err;
        }
    },

    // ── Vendors ──
    vendors: {
        getAll: ()         => API.request('/vendors'),
        getById: (id)      => API.request(`/vendors/${id}`),
        create: (data)     => API.request('/vendors', { method: 'POST', body: data }),
        update: (id, data) => API.request(`/vendors/${id}`, { method: 'PUT', body: data }),
        delete: (id)       => API.request(`/vendors/${id}`, { method: 'DELETE' })
    },

    // ── Products ──
    products: {
        getAll: (params = {}) => {
            const qs = new URLSearchParams(params).toString();
            return API.request(`/products${qs ? '?' + qs : ''}`);
        },
        getById: (id)       => API.request(`/products/${id}`),
        create: (data)      => API.request('/products', { method: 'POST', body: data }),
        update: (id, data)  => API.request(`/products/${id}`, { method: 'PUT', body: data }),
        delete: (id)        => API.request(`/products/${id}`, { method: 'DELETE' }),
        getCategories: ()   => API.request('/products/categories')
    },

    // ── Vendor Products ──
    vendorProducts: {
        getAll: (params = {}) => {
            const qs = new URLSearchParams(params).toString();
            return API.request(`/vendor-products${qs ? '?' + qs : ''}`);
        },
        getById: (id)       => API.request(`/vendor-products/${id}`),
        create: (data)      => API.request('/vendor-products', { method: 'POST', body: data }),
        update: (id, data)  => API.request(`/vendor-products/${id}`, { method: 'PUT', body: data }),
        delete: (id)        => API.request(`/vendor-products/${id}`, { method: 'DELETE' })
    },

    // ── Customers ──
    customers: {
        getAll: ()          => API.request('/customers'),
        getById: (id)       => API.request(`/customers/${id}`),
        create: (data)      => API.request('/customers', { method: 'POST', body: data }),
        update: (id, data)  => API.request(`/customers/${id}`, { method: 'PUT', body: data }),
        delete: (id)        => API.request(`/customers/${id}`, { method: 'DELETE' }),
        addAddress: (id, data)    => API.request(`/customers/${id}/addresses`, { method: 'POST', body: data }),
        deleteAddress: (id, aid)  => API.request(`/customers/${id}/addresses/${aid}`, { method: 'DELETE' })
    },

    // ── Orders ──
    orders: {
        getAll: (params = {}) => {
            const qs = new URLSearchParams(params).toString();
            return API.request(`/orders${qs ? '?' + qs : ''}`);
        },
        getById: (id)        => API.request(`/orders/${id}`),
        create: (data)       => API.request('/orders', { method: 'POST', body: data }),
        updateStatus: (id, status) => API.request(`/orders/${id}/status`, { method: 'PATCH', body: { status } })
    },

    // ── Inventory ──
    inventory: {
        getAll: (params = {}) => {
            const qs = new URLSearchParams(params).toString();
            return API.request(`/inventory${qs ? '?' + qs : ''}`);
        },
        updateStock: (vpId, quantity) => API.request(`/inventory/${vpId}`, { method: 'PUT', body: { stock_quantity: quantity } }),
        getDashboardStats: () => API.request('/inventory/dashboard')
    },

    // ── Auth ──
    auth: {
        register: (data) => API.request('/auth/register', { method: 'POST', body: data }),
        login: (data) => API.request('/auth/login', { method: 'POST', body: data }),
        google: (data) => API.request('/auth/google', { method: 'POST', body: data }),
        getProfile: () => API.request('/auth/profile'),
        updateProfile: (data) => API.request('/auth/profile', { method: 'PUT', body: data })
    },

    // ── Payments ──
    payments: {
        create: (data) => API.request('/payments', { method: 'POST', body: data }),
        getMyPayments: () => API.request('/payments/my'),
        getByCustomer: (id) => API.request(`/payments/customer/${id}`),
        getByOrder: (id) => API.request(`/payments/order/${id}`)
    },

    // ── Vendor Dashboard ──
    vendorDashboard: {
        getStats: () => API.request('/vendor-dashboard/stats'),
        getProducts: () => API.request('/vendor-dashboard/products'),
        addProduct: (data) => API.request('/vendor-dashboard/products', { method: 'POST', body: data }),
        updateProduct: (vpId, data) => API.request(`/vendor-dashboard/products/${vpId}`, { method: 'PUT', body: data }),
        deleteProduct: (vpId) => API.request(`/vendor-dashboard/products/${vpId}`, { method: 'DELETE' }),
        getOrders: () => API.request('/vendor-dashboard/orders'),
        getEarnings: () => API.request('/vendor-dashboard/earnings'),
        updateOrderStatus: (orderId, status) => API.request(`/vendor-dashboard/orders/${orderId}/status`, { method: 'PATCH', body: { status } })
    }
};

// ============================================================
// Toast Notification System
// ============================================================
const Toast = {
    container: null,

    init() {
        if (this.container) return;
        this.container = document.createElement('div');
        this.container.className = 'toast-container';
        this.container.id = 'toast-container';
        document.body.appendChild(this.container);
    },

    show(type, title, message, duration = 3500) {
        this.init();
        const icons = { success: '✓', error: '✕', info: 'ℹ' };
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || 'ℹ'}</div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                ${message ? `<div class="toast-message">${message}</div>` : ''}
            </div>
        `;
        this.container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('removing');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },

    success(title, msg) { this.show('success', title, msg); },
    error(title, msg)   { this.show('error', title, msg); },
    info(title, msg)    { this.show('info', title, msg); }
};

// ============================================================
// Cart Manager
// ============================================================
const Cart = {
    KEY: 'galikart_cart',

    getItems() {
        const data = localStorage.getItem(this.KEY);
        return data ? JSON.parse(data) : [];
    },

    save(items) {
        localStorage.setItem(this.KEY, JSON.stringify(items));
        this.updateBadge();
        window.dispatchEvent(new Event('cart-updated'));
    },

    addItem(vendorProduct) {
        const items = this.getItems();
        const existing = items.find(i => i.vendor_product_id === vendorProduct.vendor_product_id);

        if (existing) {
            existing.quantity += 1;
        } else {
            items.push({
                vendor_product_id: vendorProduct.vendor_product_id,
                product_name: vendorProduct.product_name,
                vendor_name: vendorProduct.vendor_name,
                price: parseFloat(vendorProduct.price),
                quantity: 1,
                category: vendorProduct.category || '',
                image_url: vendorProduct.image_url || ''
            });
        }

        this.save(items);
        Toast.success('Added to cart', `${vendorProduct.product_name} from ${vendorProduct.vendor_name}`);
    },

    updateQuantity(vpId, qty) {
        let items = this.getItems();
        if (qty <= 0) {
            items = items.filter(i => i.vendor_product_id !== vpId);
        } else {
            const item = items.find(i => i.vendor_product_id === vpId);
            if (item) item.quantity = qty;
        }
        this.save(items);
    },

    removeItem(vpId) {
        const items = this.getItems().filter(i => i.vendor_product_id !== vpId);
        this.save(items);
    },

    clear() {
        localStorage.removeItem(this.KEY);
        this.updateBadge();
        window.dispatchEvent(new Event('cart-updated'));
    },

    getTotal() {
        return this.getItems().reduce((sum, i) => sum + (i.price * i.quantity), 0);
    },

    getCount() {
        return this.getItems().reduce((sum, i) => sum + i.quantity, 0);
    },

    updateBadge() {
        const badges = document.querySelectorAll('.cart-count');
        const count = this.getCount();
        badges.forEach(b => {
            b.textContent = count;
            b.style.display = count > 0 ? 'flex' : 'none';
        });
    }
};

// ============================================================
// Utility Functions
// ============================================================
const Utils = {
    formatPrice(amount) {
        return '₹' + parseFloat(amount).toFixed(2);
    },

    formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    },

    getCategoryEmoji(category) {
        const map = {
            'North Indian': '🍛', 'South Indian': '🥘', 'Chinese': '🥟',
            'Chaat': '🫕', 'Beverages': '🥤', 'Desserts': '🍧',
            'Biryani': '🍚', 'Snacks': '🥠', 'Rolls': '🌯',
            'Electronics': '📱', 'Fashion': '👗', 'Groceries': '🛒',
            'Daily Needs': '🏠', 'Books': '📚', 'Health': '💊',
            'Home': '🏡', 'General': '📦'
        };
        return map[category] || '📦';
    },

    getCategoryImage(category) {
        // High-quality deterministic images for every category
        const map = {
            'Biryani': 'https://images.unsplash.com/photo-1589302168068-964664d93cb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Chaat': 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'South Indian': 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'North Indian': 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Chinese': 'https://images.unsplash.com/photo-1563245372-f21724e3856d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Beverages': 'https://images.unsplash.com/photo-1556881286-fc6915169721?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Desserts': 'https://images.unsplash.com/photo-1563805042-7684c8e9e5cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Snacks': 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Rolls': 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Electronics': 'https://images.unsplash.com/photo-1498049794561-7780e7231661?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Fashion': 'https://images.unsplash.com/photo-1445205170230-053b83016050?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Groceries': 'https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Daily Needs': 'https://images.unsplash.com/photo-1601598851547-4302969d0614?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Books': 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Health': 'https://images.unsplash.com/photo-1584308666744-24d5e4a779ce?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'Home': 'https://images.unsplash.com/photo-1513694203232-719a280e022f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
            'General': 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
        };
        // Fallback to General image if category not found instead of null, so every product gets an image
        return map[category] || map['General'];
    },

    getStatusColor(status) {
        const map = {
            pending: 'turmeric', confirmed: 'saffron', preparing: 'saffron',
            shipped: 'mint', delivered: 'mint', cancelled: 'chili'
        };
        return map[status] || 'dim';
    },

    getPaymentMethodIcon(method) {
        const map = { upi: '📲', card: '💳', netbanking: '🏦', wallet: '👛', cod: '💵' };
        return map[method] || '💰';
    },

    getPaymentMethodLabel(method) {
        const map = { upi: 'UPI', card: 'Credit/Debit Card', netbanking: 'Net Banking', wallet: 'Wallet', cod: 'Cash on Delivery' };
        return map[method] || method;
    },

    debounce(fn, delay = 300) {
        let timer;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    },

    animateCounter(el, target, duration = 1200) {
        const start = 0;
        const startTime = performance.now();
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (target - start) * eased);
            el.textContent = current.toLocaleString('en-IN');
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }
};

// ============================================================
// Auth State Manager
// ============================================================
const Auth = {
    KEY: 'galikart_auth',

    save(data) {
        localStorage.setItem(this.KEY, JSON.stringify(data));
        window.dispatchEvent(new Event('auth-changed'));
    },

    get() {
        const data = localStorage.getItem(this.KEY);
        return data ? JSON.parse(data) : null;
    },

    getToken() {
        const auth = this.get();
        return auth ? auth.token : null;
    },

    getUser() {
        const auth = this.get();
        return auth ? auth.user : null;
    },

    isLoggedIn() {
        return !!this.getToken();
    },

    isVendor() {
        const user = this.getUser();
        return user && user.role === 'vendor';
    },

    isCustomer() {
        const user = this.getUser();
        return user && user.role === 'customer';
    },

    clearLocal() {
        localStorage.removeItem(this.KEY);
    },

    logout() {
        this.clearLocal();
        Cart.clear();
        window.dispatchEvent(new Event('auth-changed'));
        window.location.href = '/login';
    }
};

// ============================================================
// Init — cart badge on every page
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    Cart.updateBadge();
});

