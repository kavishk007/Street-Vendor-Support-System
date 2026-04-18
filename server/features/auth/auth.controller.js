const authService = require('./auth.service');

const authController = {
    async register(req, res, next) {
        try {
            const result = await authService.register(req.body);
            res.status(201).json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async login(req, res, next) {
        try {
            const result = await authService.login(req.body);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async googleAuth(req, res, next) {
        try {
            const result = await authService.googleAuth(req.body);
            res.json({ success: true, data: result });
        } catch (err) { next(err); }
    },

    async getProfile(req, res, next) {
        try {
            const profile = await authService.getProfile(req.user.user_id);
            res.json({ success: true, data: profile });
        } catch (err) { next(err); }
    },

    async updateProfile(req, res, next) {
        try {
            const profile = await authService.updateProfile(req.user.user_id, req.body);
            res.json({ success: true, data: profile });
        } catch (err) { next(err); }
    }
};

module.exports = authController;
