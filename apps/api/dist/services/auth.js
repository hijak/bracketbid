"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeAuth = initializeAuth;
exports.handleOAuthLogin = handleOAuthLogin;
exports.registerWithEmail = registerWithEmail;
exports.loginWithEmail = loginWithEmail;
exports.generateTokens = generateTokens;
exports.verifyToken = verifyToken;
exports.refreshAccessToken = refreshAccessToken;
const passport_1 = __importDefault(require("passport"));
const passport_google_oauth20_1 = require("passport-google-oauth20");
const passport_facebook_1 = require("passport-facebook");
const passport_microsoft_1 = require("passport-microsoft");
const passport_jwt_1 = require("passport-jwt");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const database_1 = require("../config/database");
const schema_1 = require("../db/schema");
const drizzle_orm_1 = require("drizzle-orm");
const database_2 = require("../config/database");
const logger_1 = require("../utils/logger");
// Initialize Passport strategies
function initializeAuth() {
    // JWT Strategy
    passport_1.default.use(new passport_jwt_1.Strategy({
        jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
        secretOrKey: database_2.config.jwt.secret,
    }, async (payload, done) => {
        try {
            const user = await database_1.db.query.users.findFirst({
                where: (0, drizzle_orm_1.eq)(schema_1.users.id, payload.sub),
            });
            if (user) {
                return done(null, {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    avatar: user.avatar,
                });
            }
            return done(null, false);
        }
        catch (error) {
            return done(error, false);
        }
    }));
    // Google OAuth Strategy
    if (process.env['GOOGLE_CLIENT_ID'] && process.env['GOOGLE_CLIENT_SECRET']) {
        passport_1.default.use(new passport_google_oauth20_1.Strategy({
            clientID: process.env['GOOGLE_CLIENT_ID'],
            clientSecret: process.env['GOOGLE_CLIENT_SECRET'],
            callbackURL: '/api/auth/google/callback',
        }, async (accessToken, refreshToken, profile, done) => {
            try {
                const oauthProfile = {
                    id: profile.id,
                    provider: 'google',
                    email: profile.emails?.[0]?.value || '',
                    name: profile.displayName,
                    avatar: profile.photos?.[0]?.value || null,
                    accessToken,
                    refreshToken: refreshToken || null,
                };
                const user = await handleOAuthLogin(oauthProfile);
                return done(null, user);
            }
            catch (error) {
                logger_1.logger.error('Google OAuth error:', error);
                return done(error, false);
            }
        }));
    }
    // Facebook OAuth Strategy
    if (process.env['FACEBOOK_CLIENT_ID'] && process.env['FACEBOOK_CLIENT_SECRET']) {
        passport_1.default.use(new passport_facebook_1.Strategy({
            clientID: process.env['FACEBOOK_CLIENT_ID'],
            clientSecret: process.env['FACEBOOK_CLIENT_SECRET'],
            callbackURL: '/api/auth/facebook/callback',
            profileFields: ['id', 'displayName', 'photos', 'email'],
        }, async (accessToken, refreshToken, profile, done) => {
            try {
                const oauthProfile = {
                    id: profile.id,
                    provider: 'facebook',
                    email: profile.emails?.[0]?.value || '',
                    name: profile.displayName,
                    avatar: profile.photos?.[0]?.value || null,
                    accessToken,
                    refreshToken: refreshToken || null,
                };
                const user = await handleOAuthLogin(oauthProfile);
                return done(null, user);
            }
            catch (error) {
                logger_1.logger.error('Facebook OAuth error:', error);
                return done(error, false);
            }
        }));
    }
    // Microsoft OAuth Strategy
    if (process.env['MICROSOFT_CLIENT_ID'] && process.env['MICROSOFT_CLIENT_SECRET']) {
        passport_1.default.use(new passport_microsoft_1.Strategy({
            clientID: process.env['MICROSOFT_CLIENT_ID'],
            clientSecret: process.env['MICROSOFT_CLIENT_SECRET'],
            callbackURL: '/api/auth/microsoft/callback',
            scope: ['user.read'],
        }, async (accessToken, refreshToken, profile, done) => {
            try {
                const oauthProfile = {
                    id: profile.id,
                    provider: 'microsoft',
                    email: profile.emails?.[0]?.value || profile._json?.userPrincipalName || '',
                    name: profile.displayName,
                    avatar: profile.photos?.[0]?.value || null,
                    accessToken,
                    refreshToken: refreshToken || null,
                };
                const user = await handleOAuthLogin(oauthProfile);
                return done(null, user);
            }
            catch (error) {
                logger_1.logger.error('Microsoft OAuth error:', error);
                return done(error, false);
            }
        }));
    }
    passport_1.default.serializeUser((user, done) => {
        done(null, user.id);
    });
    passport_1.default.deserializeUser(async (id, done) => {
        try {
            const user = await database_1.db.query.users.findFirst({
                where: (0, drizzle_orm_1.eq)(schema_1.users.id, id),
            });
            if (user) {
                done(null, {
                    id: user.id,
                    email: user.email,
                    name: user.name,
                    avatar: user.avatar,
                });
            }
            else {
                done(null, false);
            }
        }
        catch (error) {
            done(error, false);
        }
    });
}
// Handle OAuth login/registration
async function handleOAuthLogin(profile) {
    try {
        // Check if OAuth account exists
        const existingOAuth = await database_1.db.query.oauthAccounts.findFirst({
            where: (0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(schema_1.oauthAccounts.provider, profile.provider), (0, drizzle_orm_1.eq)(schema_1.oauthAccounts.providerAccountId, profile.id)),
            with: {
                user: true,
            },
        });
        if (existingOAuth) {
            // Update tokens
            await database_1.db.update(schema_1.oauthAccounts)
                .set({
                accessToken: profile.accessToken,
                refreshToken: profile.refreshToken || null,
                updatedAt: new Date(),
            })
                .where((0, drizzle_orm_1.eq)(schema_1.oauthAccounts.id, existingOAuth.id));
            return {
                id: existingOAuth.user.id,
                email: existingOAuth.user.email,
                name: existingOAuth.user.name,
                avatar: existingOAuth.user.avatar,
            };
        }
        // Check if user exists with same email
        const existingUser = await database_1.db.query.users.findFirst({
            where: (0, drizzle_orm_1.eq)(schema_1.users.email, profile.email),
        });
        let userId;
        if (existingUser) {
            // Link OAuth account to existing user
            userId = existingUser.id;
            // Update user info if newer
            await database_1.db.update(schema_1.users)
                .set({
                name: profile.name,
                avatar: profile.avatar || null,
                updatedAt: new Date(),
            })
                .where((0, drizzle_orm_1.eq)(schema_1.users.id, existingUser.id));
        }
        else {
            // Create new user
            const newUser = await database_1.db.insert(schema_1.users).values({
                email: profile.email,
                name: profile.name,
                avatar: profile.avatar || null,
                emailVerified: true, // OAuth emails are considered verified
            });
            userId = newUser[0].insertId;
        }
        // Create OAuth account record
        await database_1.db.insert(schema_1.oauthAccounts).values({
            userId,
            provider: profile.provider,
            providerAccountId: profile.id,
            accessToken: profile.accessToken,
            refreshToken: profile.refreshToken || null,
        });
        return {
            id: userId,
            email: profile.email,
            name: profile.name,
            avatar: profile.avatar || null,
        };
    }
    catch (error) {
        logger_1.logger.error('OAuth login error:', error);
        throw error;
    }
}
// Email/Password authentication
async function registerWithEmail(email, password, name) {
    try {
        // Check if user already exists
        const existingUser = await database_1.db.query.users.findFirst({
            where: (0, drizzle_orm_1.eq)(schema_1.users.email, email),
        });
        if (existingUser) {
            throw new Error('User already exists with this email');
        }
        // Hash password
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        // Create user
        const newUser = await database_1.db.insert(schema_1.users).values({
            email,
            name,
            passwordHash,
        });
        const userId = newUser[0].insertId;
        return {
            id: userId,
            email,
            name,
        };
    }
    catch (error) {
        logger_1.logger.error('Email registration error:', error);
        throw error;
    }
}
async function loginWithEmail(email, password) {
    try {
        // Find user by email
        const user = await database_1.db.query.users.findFirst({
            where: (0, drizzle_orm_1.eq)(schema_1.users.email, email),
        });
        if (!user || !user.passwordHash) {
            throw new Error('Invalid credentials');
        }
        // Check password
        const isValid = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isValid) {
            throw new Error('Invalid credentials');
        }
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            avatar: user.avatar,
        };
    }
    catch (error) {
        logger_1.logger.error('Email login error:', error);
        throw error;
    }
}
// JWT token generation
function generateTokens(user) {
    const payload = {
        sub: user.id,
        email: user.email,
        name: user.name,
    };
    const accessToken = jsonwebtoken_1.default.sign(payload, database_2.config.jwt.secret, {
        expiresIn: '15m', // Short-lived access token
        issuer: 'bracketbid-api',
        audience: 'bracketbid-app',
    });
    const refreshToken = jsonwebtoken_1.default.sign(payload, database_2.config.jwt.secret, {
        expiresIn: '7d', // Long-lived refresh token
        issuer: 'bracketbid-api',
        audience: 'bracketbid-app',
    });
    return { accessToken, refreshToken };
}
// Verify and refresh tokens
function verifyToken(token) {
    try {
        return jsonwebtoken_1.default.verify(token, database_2.config.jwt.secret);
    }
    catch (error) {
        throw new Error('Invalid or expired token');
    }
}
async function refreshAccessToken(refreshToken) {
    try {
        const payload = verifyToken(refreshToken);
        // Get fresh user data
        const user = await database_1.db.query.users.findFirst({
            where: (0, drizzle_orm_1.eq)(schema_1.users.id, payload.sub),
        });
        if (!user) {
            throw new Error('User not found');
        }
        const authUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            avatar: user.avatar,
        };
        const { accessToken } = generateTokens(authUser);
        return { accessToken };
    }
    catch (error) {
        logger_1.logger.error('Token refresh error:', error);
        throw new Error('Invalid refresh token');
    }
}
//# sourceMappingURL=auth.js.map