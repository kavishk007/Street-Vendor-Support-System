// ============================================================
// GaliKart — Shared Navigation Builder
// Automatically builds role-aware nav links + user menu
// Include AFTER api.js on every page
// ============================================================
(function () {
    'use strict';

    function buildNav() {
        const navLinksEl = document.querySelector('.nav-links, #nav-links, ul.nav-links');
        const navActionsEl = document.querySelector('.nav-actions, #nav-actions');
        if (!navLinksEl) return;

        const isLoggedIn = Auth.isLoggedIn();
        const user = isLoggedIn ? Auth.getUser() : null;
        const role = user ? user.role : null;
        const isVendor = role === 'vendor';
        const isCustomer = role === 'customer';
        const currentPath = window.location.pathname;

        // ── Build role-aware nav links ──
        const links = [{ href: '/', label: 'Home' }];

        if (isLoggedIn) {
            links.push({ href: '/catalog', label: 'Catalog' });

            if (isVendor) {
                links.push({ href: '/vendor-portal', label: 'My Shop' });
            } else {
                links.push({ href: '/my-orders', label: 'Orders' });
            }
        }

        // Determine tag type (ul>li>a or div>a)
        const isUl = navLinksEl.tagName === 'UL';

        navLinksEl.innerHTML = links.map(link => {
            const activeClass = currentPath === link.href ? 'active' : '';
            if (isUl) {
                return `<li><a href="${link.href}" class="${activeClass}">${link.label}</a></li>`;
            }
            return `<a href="${link.href}" class="nav-link ${activeClass}">${link.label}</a>`;
        }).join('');

        // ── Build nav-actions (user menu or sign-in) ──
        if (!navActionsEl) return;

        if (isLoggedIn && user) {
            const initial = (user.full_name || user.username || '?').charAt(0).toUpperCase();
            const cartCount = Cart.getCount();
            const cartDisplay = cartCount > 0 ? 'flex' : 'none';

            navActionsEl.innerHTML = `
                ${isCustomer ? `
                    <button class="btn btn-icon btn-tertiary cart-btn" id="nav-cart-btn" onclick="window.location.href='/cart'" aria-label="Cart" style="position:relative;">
                        🛒<span class="cart-count" style="display:${cartDisplay}">${cartCount}</span>
                    </button>
                ` : ''}
                <div class="nav-user-menu" style="position:relative;">
                    <button class="user-avatar-nav" id="user-menu-toggle"
                        style="display:flex;align-items:center;gap:6px;padding:5px 14px;border-radius:999px;
                        background:rgba(99,102,241,0.08);border:1px solid rgba(99,102,241,0.18);
                        color:var(--accent-primary-h);cursor:pointer;font-weight:600;font-size:0.8125rem;
                        transition:all 150ms ease;">
                        <span style="width:24px;height:24px;border-radius:50%;background:var(--gradient-accent);
                            display:flex;align-items:center;justify-content:center;font-size:0.7rem;color:#fff;">
                            ${initial}
                        </span>
                        ${user.full_name || user.username}
                        <span style="font-size:0.6rem;opacity:0.7;margin-left:2px;">${isVendor ? '🏪' : '👤'}</span>
                    </button>
                    <div class="user-dropdown" id="user-dropdown" style="display:none;position:absolute;top:calc(100% + 8px);right:0;
                        background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);
                        min-width:200px;padding:8px 0;box-shadow:0 8px 32px rgba(0,0,0,0.3);z-index:9999;">
                        <div style="padding:10px 16px;border-bottom:1px solid var(--border-subtle);margin-bottom:4px;">
                            <div style="font-weight:600;font-size:0.875rem;">${user.full_name || user.username}</div>
                            <div style="font-size:0.75rem;color:var(--text-dim);">${user.email || ''}</div>
                            <div style="font-size:0.6875rem;color:var(--accent-primary);text-transform:uppercase;margin-top:4px;">${role}</div>
                        </div>
                        ${isVendor ? `
                            <a href="/vendor-portal" style="display:flex;align-items:center;gap:8px;padding:8px 16px;color:var(--text-secondary);font-size:0.8125rem;text-decoration:none;">🏪 My Shop</a>
                        ` : `
                            <a href="/my-orders" style="display:flex;align-items:center;gap:8px;padding:8px 16px;color:var(--text-secondary);font-size:0.8125rem;text-decoration:none;">📦 My Orders</a>
                            <a href="/my-account" style="display:flex;align-items:center;gap:8px;padding:8px 16px;color:var(--text-secondary);font-size:0.8125rem;text-decoration:none;">👤 My Account</a>
                            <a href="/cart" style="display:flex;align-items:center;gap:8px;padding:8px 16px;color:var(--text-secondary);font-size:0.8125rem;text-decoration:none;">🛒 Cart</a>
                        `}
                        <div style="border-top:1px solid var(--border-subtle);margin-top:4px;padding-top:4px;">
                            <button onclick="Auth.logout()" style="display:flex;align-items:center;gap:8px;padding:8px 16px;color:var(--text-dim);font-size:0.8125rem;background:none;border:none;cursor:pointer;width:100%;text-align:left;">🚪 Sign Out</button>
                        </div>
                    </div>
                </div>
            `;

            // Toggle dropdown
            const toggle = navActionsEl.querySelector('#user-menu-toggle');
            const dropdown = navActionsEl.querySelector('#user-dropdown');
            if (toggle && dropdown) {
                toggle.addEventListener('click', (e) => {
                    e.stopPropagation();
                    dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
                });
                document.addEventListener('click', () => { dropdown.style.display = 'none'; });
            }
        } else {
            navActionsEl.innerHTML = `
                <a href="/login" class="btn btn-secondary btn-sm" style="margin-right:8px;">Login</a>
                <a href="/login" class="btn btn-primary btn-sm">Sign Up</a>
            `;
        }
    }

    // Run on DOMContentLoaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', buildNav);
    } else {
        buildNav();
    }
})();
