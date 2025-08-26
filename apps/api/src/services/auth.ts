import passport from 'passport'
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import { Strategy as FacebookStrategy } from 'passport-facebook'
import { Strategy as MicrosoftStrategy } from 'passport-microsoft'
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from '../config/database'
import { users, oauthAccounts } from '../db/schema'
import { eq, and } from 'drizzle-orm'
import { config } from '../config/database'
import { logger } from '../utils/logger'

export interface OAuthProfile {
  id: string
  provider: string
  email: string
  name: string
  avatar?: string | null
  accessToken: string
  refreshToken?: string | null
}

export interface AuthUser {
  id: string
  email: string
  name: string
  avatar?: string | null
}

// Initialize Passport strategies
export function initializeAuth() {
  // JWT Strategy
  passport.use(new JwtStrategy({
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: config.jwt.secret,
  }, async (payload, done) => {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.id, payload.sub),
      })
      
      if (user) {
        return done(null, {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
        })
      }
      
      return done(null, false)
    } catch (error) {
      return done(error, false)
    }
  }))

  // Google OAuth Strategy
  if (process.env['GOOGLE_CLIENT_ID'] && process.env['GOOGLE_CLIENT_SECRET']) {
    passport.use(new GoogleStrategy({
      clientID: process.env['GOOGLE_CLIENT_ID'],
      clientSecret: process.env['GOOGLE_CLIENT_SECRET'],
      callbackURL: '/api/auth/google/callback',
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const oauthProfile: OAuthProfile = {
          id: profile.id,
          provider: 'google',
          email: profile.emails?.[0]?.value || '',
          name: profile.displayName,
          avatar: profile.photos?.[0]?.value || null,
          accessToken,
          refreshToken: refreshToken || null,
        }
        
        const user = await handleOAuthLogin(oauthProfile)
        return done(null, user)
      } catch (error) {
        logger.error('Google OAuth error:', error)
        return done(error, false)
      }
    }))
  }

  // Facebook OAuth Strategy
  if (process.env['FACEBOOK_CLIENT_ID'] && process.env['FACEBOOK_CLIENT_SECRET']) {
    passport.use(new FacebookStrategy({
      clientID: process.env['FACEBOOK_CLIENT_ID'],
      clientSecret: process.env['FACEBOOK_CLIENT_SECRET'],
      callbackURL: '/api/auth/facebook/callback',
      profileFields: ['id', 'displayName', 'photos', 'email'],
    }, async (accessToken, refreshToken, profile, done) => {
      try {
        const oauthProfile: OAuthProfile = {
          id: profile.id,
          provider: 'facebook',
          email: profile.emails?.[0]?.value || '',
          name: profile.displayName,
          avatar: profile.photos?.[0]?.value || null,
          accessToken,
          refreshToken: refreshToken || null,
        }
        
        const user = await handleOAuthLogin(oauthProfile)
        return done(null, user)
      } catch (error) {
        logger.error('Facebook OAuth error:', error)
        return done(error, false)
      }
    }))
  }

  // Microsoft OAuth Strategy
  if (process.env['MICROSOFT_CLIENT_ID'] && process.env['MICROSOFT_CLIENT_SECRET']) {
    passport.use(new MicrosoftStrategy({
      clientID: process.env['MICROSOFT_CLIENT_ID'],
      clientSecret: process.env['MICROSOFT_CLIENT_SECRET'],
      callbackURL: '/api/auth/microsoft/callback',
      scope: ['user.read'],
    }, async (accessToken: any, refreshToken: any, profile: any, done: any) => {
      try {
        const oauthProfile: OAuthProfile = {
          id: profile.id,
          provider: 'microsoft',
          email: profile.emails?.[0]?.value || profile._json?.userPrincipalName || '',
          name: profile.displayName,
          avatar: profile.photos?.[0]?.value || null,
          accessToken,
          refreshToken: refreshToken || null,
        }
        
        const user = await handleOAuthLogin(oauthProfile)
        return done(null, user)
      } catch (error) {
        logger.error('Microsoft OAuth error:', error)
        return done(error, false)
      }
    }))
  }

  passport.serializeUser((user: any, done) => {
    done(null, user.id)
  })

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await db.query.users.findFirst({
        where: eq(users.id, id),
      })
      
      if (user) {
        done(null, {
          id: user.id,
          email: user.email,
          name: user.name,
          avatar: user.avatar,
        })
      } else {
        done(null, false)
      }
    } catch (error) {
      done(error, false)
    }
  })
}

// Handle OAuth login/registration
export async function handleOAuthLogin(profile: OAuthProfile): Promise<AuthUser> {
  try {
    // Check if OAuth account exists
    const existingOAuth = await db.query.oauthAccounts.findFirst({
      where: and(
        eq(oauthAccounts.provider, profile.provider),
        eq(oauthAccounts.providerAccountId, profile.id)
      ),
      with: {
        user: true,
      },
    })

    if (existingOAuth) {
      // Update tokens
      await db.update(oauthAccounts)
        .set({
          accessToken: profile.accessToken,
          refreshToken: profile.refreshToken || null,
          updatedAt: new Date(),
        })
        .where(eq(oauthAccounts.id, existingOAuth.id))

      return {
        id: existingOAuth.user.id,
        email: existingOAuth.user.email,
        name: existingOAuth.user.name,
        avatar: existingOAuth.user.avatar,
      }
    }

    // Check if user exists with same email
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, profile.email),
    })

    let userId: string

    if (existingUser) {
      // Link OAuth account to existing user
      userId = existingUser.id
      
      // Update user info if newer
      await db.update(users)
        .set({
          name: profile.name,
          avatar: profile.avatar || null,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingUser.id))
    } else {
      // Create new user
      const newUser = await db.insert(users).values({
        email: profile.email,
        name: profile.name,
        avatar: profile.avatar || null,
        emailVerified: true, // OAuth emails are considered verified
      })
      
      userId = (newUser[0].insertId as unknown) as string
    }

    // Create OAuth account record
    await db.insert(oauthAccounts).values({
      userId,
      provider: profile.provider,
      providerAccountId: profile.id,
      accessToken: profile.accessToken,
      refreshToken: profile.refreshToken || null,
    })

    return {
      id: userId,
      email: profile.email,
      name: profile.name,
      avatar: profile.avatar || null,
    }
  } catch (error) {
    logger.error('OAuth login error:', error)
    throw error
  }
}

// Email/Password authentication
export async function registerWithEmail(
  email: string,
  password: string,
  name: string
): Promise<AuthUser> {
  try {
    // Check if user already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    })

    if (existingUser) {
      throw new Error('User already exists with this email')
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    // Create user
    const newUser = await db.insert(users).values({
      email,
      name,
      passwordHash,
    })

    const userId = (newUser[0].insertId as unknown) as string

    return {
      id: userId,
      email,
      name,
    }
  } catch (error) {
    logger.error('Email registration error:', error)
    throw error
  }
}

export async function loginWithEmail(
  email: string,
  password: string
): Promise<AuthUser> {
  try {
    // Find user by email
    const user = await db.query.users.findFirst({
      where: eq(users.email, email),
    })

    if (!user || !user.passwordHash) {
      throw new Error('Invalid credentials')
    }

    // Check password
    const isValid = await bcrypt.compare(password, user.passwordHash)

    if (!isValid) {
      throw new Error('Invalid credentials')
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
    }
  } catch (error) {
    logger.error('Email login error:', error)
    throw error
  }
}

// JWT token generation
export function generateTokens(user: AuthUser) {
  const payload = {
    sub: user.id,
    email: user.email,
    name: user.name,
  }

  const accessToken = jwt.sign(payload, config.jwt.secret, {
    expiresIn: '15m', // Short-lived access token
    issuer: 'bracketbid-api',
    audience: 'bracketbid-app',
  })

  const refreshToken = jwt.sign(payload, config.jwt.secret, {
    expiresIn: '7d', // Long-lived refresh token
    issuer: 'bracketbid-api',
    audience: 'bracketbid-app',
  })

  return { accessToken, refreshToken }
}

// Verify and refresh tokens
export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, config.jwt.secret)
  } catch (error) {
    throw new Error('Invalid or expired token')
  }
}

export async function refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
  try {
    const payload = verifyToken(refreshToken)
    
    // Get fresh user data
    const user = await db.query.users.findFirst({
      where: eq(users.id, payload.sub),
    })

    if (!user) {
      throw new Error('User not found')
    }

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
    }

    const { accessToken } = generateTokens(authUser)
    return { accessToken }
  } catch (error) {
    logger.error('Token refresh error:', error)
    throw new Error('Invalid refresh token')
  }
}