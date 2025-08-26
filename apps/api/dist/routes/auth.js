"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = require("express");
const passport_1 = __importDefault(require("passport"));
const zod_1 = require("zod");
const errorHandler_1 = require("../middleware/errorHandler");
const auth_1 = require("../middleware/auth");
const auth_2 = require("../services/auth");
// Initialize authentication strategies
(0, auth_2.initializeAuth)();
exports.authRoutes = (0, express_1.Router)();
// Validation schemas
const registerSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(8, 'Password must be at least 8 characters'),
    name: zod_1.z.string().min(1, 'Name is required').max(255, 'Name too long'),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
const refreshSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(1, 'Refresh token is required'),
});
// Email/Password Registration
exports.authRoutes.post('/register', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success) {
        throw (0, errorHandler_1.createApiError)(validation.error.errors[0]?.message || 'Invalid input', 400);
    }
    const { email, password, name } = validation.data;
    try {
        const user = await (0, auth_2.registerWithEmail)(email, password, name);
        const tokens = (0, auth_2.generateTokens)(user);
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user,
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken,
            }
        });
    }
    catch (error) {
        if (error.message === 'User already exists with this email') {
            throw (0, errorHandler_1.createApiError)('User already exists with this email', 409);
        }
        throw error;
    }
}));
// Email/Password Login
exports.authRoutes.post('/login', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
        throw (0, errorHandler_1.createApiError)(validation.error.errors[0]?.message || 'Invalid input', 400);
    }
    const { email, password } = validation.data;
    try {
        const user = await (0, auth_2.loginWithEmail)(email, password);
        const tokens = (0, auth_2.generateTokens)(user);
        res.json({
            success: true,
            message: 'Login successful',
            data: {
                user,
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken,
            }
        });
    }
    catch (error) {
        if (error.message === 'Invalid credentials') {
            throw (0, errorHandler_1.createApiError)('Invalid email or password', 401);
        }
        throw error;
    }
}));
// Token Refresh
exports.authRoutes.post('/refresh', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const validation = refreshSchema.safeParse(req.body);
    if (!validation.success) {
        throw (0, errorHandler_1.createApiError)(validation.error.errors[0]?.message || 'Invalid input', 400);
    }
    const { refreshToken } = validation.data;
    try {
        const result = await (0, auth_2.refreshAccessToken)(refreshToken);
        res.json({
            success: true,
            data: result
        });
    }
    catch (error) {
        throw (0, errorHandler_1.createApiError)('Invalid or expired refresh token', 401);
    }
}));
// Get Current User
exports.authRoutes.get('/me', auth_1.authenticateToken, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw (0, errorHandler_1.createApiError)('User not authenticated', 401);
    }
    res.json({
        success: true,
        data: req.user
    });
}));
// Logout (client-side token removal, could implement token blacklisting)
exports.authRoutes.post('/logout', auth_1.authenticateToken, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    if (!req.user) {
        throw (0, errorHandler_1.createApiError)('User not authenticated', 401);
    }
    // TODO: Implement token blacklisting in Redis if needed
    res.json({
        success: true,
        message: 'Logged out successfully'
    });
}));
// OAuth Routes
// Google OAuth
exports.authRoutes.get('/google', passport_1.default.authenticate('google', { scope: ['profile', 'email'] }));
exports.authRoutes.get('/google/callback', passport_1.default.authenticate('google', { session: false, failureRedirect: `${process.env['CLIENT_URL'] || 'http://localhost:5173'}/login?error=oauth` }), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const user = req.user;
    const tokens = (0, auth_2.generateTokens)(user);
    // Redirect to frontend with tokens (you might want to use a more secure method)
    const redirectUrl = new URL(`${process.env['CLIENT_URL'] || 'http://localhost:5173'}/auth/callback`);
    redirectUrl.searchParams.set('token', tokens.accessToken);
    redirectUrl.searchParams.set('refresh', tokens.refreshToken);
    res.redirect(redirectUrl.toString());
}));
// Facebook OAuth
exports.authRoutes.get('/facebook', passport_1.default.authenticate('facebook', { scope: ['email'] }));
exports.authRoutes.get('/facebook/callback', passport_1.default.authenticate('facebook', { session: false, failureRedirect: `${process.env['CLIENT_URL'] || 'http://localhost:5173'}/login?error=oauth` }), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const user = req.user;
    const tokens = (0, auth_2.generateTokens)(user);
    const redirectUrl = new URL(`${process.env['CLIENT_URL'] || 'http://localhost:5173'}/auth/callback`);
    redirectUrl.searchParams.set('token', tokens.accessToken);
    redirectUrl.searchParams.set('refresh', tokens.refreshToken);
    res.redirect(redirectUrl.toString());
}));
// Microsoft OAuth  
exports.authRoutes.get('/microsoft', passport_1.default.authenticate('microsoft'));
exports.authRoutes.get('/microsoft/callback', passport_1.default.authenticate('microsoft', { session: false, failureRedirect: `${process.env['CLIENT_URL'] || 'http://localhost:5173'}/login?error=oauth` }), (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const user = req.user;
    const tokens = (0, auth_2.generateTokens)(user);
    const redirectUrl = new URL(`${process.env['CLIENT_URL'] || 'http://localhost:5173'}/auth/callback`);
    redirectUrl.searchParams.set('token', tokens.accessToken);
    redirectUrl.searchParams.set('refresh', tokens.refreshToken);
    res.redirect(redirectUrl.toString());
}));
// OAuth Provider Info (for frontend to know which providers are available)
exports.authRoutes.get('/providers', (req, res) => {
    const providers = [];
    if (process.env['GOOGLE_CLIENT_ID'])
        providers.push('google');
    if (process.env['FACEBOOK_CLIENT_ID'])
        providers.push('facebook');
    if (process.env['MICROSOFT_CLIENT_ID'])
        providers.push('microsoft');
    res.json({
        success: true,
        data: providers
    });
});
//# sourceMappingURL=auth.js.map