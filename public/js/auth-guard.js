// ============================================================
// GaliKart Auth Guard — blocks unauthenticated access
// Include BEFORE api.js on every protected page.
//
// Usage:  <script src="/js/auth-guard.js" data-require="customer"></script>
//         data-require = "any" | "customer" | "vendor" | "admin"
// ============================================================
(function () {
    const AUTH_KEY = 'galikart_auth';
    const raw = localStorage.getItem(AUTH_KEY);
    const auth = raw ? JSON.parse(raw) : null;
    const token = auth ? auth.token : null;
    const user = auth ? auth.user : null;

    // Find the script tag to read data-require attribute
    const scripts = document.querySelectorAll('script[src*="auth-guard"]');
    const selfScript = scripts[scripts.length - 1];
    const requiredRole = selfScript ? selfScript.getAttribute('data-require') : 'any';

    // Not logged in at all → login
    if (!token || !user) {
        window.location.replace('/login');
        document.documentElement.style.display = 'none'; // hide flash
        return;
    }

    // Role-based access
    if (requiredRole === 'vendor' && user.role !== 'vendor') {
        window.location.replace('/catalog');
        document.documentElement.style.display = 'none';
        return;
    }

    if (requiredRole === 'customer' && user.role === 'vendor') {
        // Vendors can still access customer pages (they're also buyers)
        // But if strict, uncomment below:
        // window.location.replace('/vendor-portal');
        // document.documentElement.style.display = 'none';
        // return;
    }

    if (requiredRole === 'admin' && user.role !== 'admin') {
        window.location.replace('/');
        document.documentElement.style.display = 'none';
        return;
    }
})();
