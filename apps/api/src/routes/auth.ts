import { Router, Request, Response } from 'express'
import passport from 'passport'
import { z } from 'zod'
import { asyncHandler, createApiError } from '../middleware/errorHandler'
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth'
import { 
  registerWithEmail, 
  loginWithEmail, 
  generateTokens, 
  refreshAccessToken,
  initializeAuth
} from '../services/auth'
import { logger } from '../utils/logger'

// Initialize authentication strategies
initializeAuth()

export const authRoutes = Router()

// Validation schemas
const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required').max(255, 'Name too long'),
})

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
})

// Email/Password Registration
authRoutes.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const validation = registerSchema.safeParse(req.body)
  
  if (!validation.success) {
    throw createApiError(validation.error.errors[0]?.message || 'Invalid input', 400)
  }

  const { email, password, name } = validation.data

  try {
    const user = await registerWithEmail(email, password, name)
    const tokens = generateTokens(user)

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      }
    })
  } catch (error: any) {
    if (error.message === 'User already exists with this email') {
      throw createApiError('User already exists with this email', 409)
    }
    throw error
  }
}))

// Email/Password Login
authRoutes.post('/login', asyncHandler(async (req: Request, res: Response) => {
  const validation = loginSchema.safeParse(req.body)
  
  if (!validation.success) {
    throw createApiError(validation.error.errors[0]?.message || 'Invalid input', 400)
  }

  const { email, password } = validation.data

  try {
    const user = await loginWithEmail(email, password)
    const tokens = generateTokens(user)

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      }
    })
  } catch (error: any) {
    if (error.message === 'Invalid credentials') {
      throw createApiError('Invalid email or password', 401)
    }
    throw error
  }
}))

// Token Refresh
authRoutes.post('/refresh', asyncHandler(async (req: Request, res: Response) => {
  const validation = refreshSchema.safeParse(req.body)
  
  if (!validation.success) {
    throw createApiError(validation.error.errors[0]?.message || 'Invalid input', 400)
  }

  const { refreshToken } = validation.data

  try {
    const result = await refreshAccessToken(refreshToken)
    
    res.json({
      success: true,
      data: result
    })
  } catch (error: any) {
    throw createApiError('Invalid or expired refresh token', 401)
  }
}))

// Get Current User
authRoutes.get('/me', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }
  
  res.json({
    success: true,
    data: req.user
  })
}))

// Logout (client-side token removal, could implement token blacklisting)
authRoutes.post('/logout', authenticateToken, asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }
  
  // TODO: Implement token blacklisting in Redis if needed
  res.json({
    success: true,
    message: 'Logged out successfully'
  })
}))

// OAuth Routes

// Google OAuth
authRoutes.get('/google', 
  passport.authenticate('google', { scope: ['profile', 'email'] })
)

authRoutes.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env['CLIENT_URL'] || 'http://localhost:5173'}/login?error=oauth` }),
  asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any
    const tokens = generateTokens(user)
    
    // Redirect to frontend with tokens (you might want to use a more secure method)
    const redirectUrl = new URL(`${process.env['CLIENT_URL'] || 'http://localhost:5173'}/auth/callback`)
    redirectUrl.searchParams.set('token', tokens.accessToken)
    redirectUrl.searchParams.set('refresh', tokens.refreshToken)
    
    res.redirect(redirectUrl.toString())
  })
)

// Facebook OAuth
authRoutes.get('/facebook',
  passport.authenticate('facebook', { scope: ['email'] })
)

authRoutes.get('/facebook/callback',
  passport.authenticate('facebook', { session: false, failureRedirect: `${process.env['CLIENT_URL'] || 'http://localhost:5173'}/login?error=oauth` }),
  asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any
    const tokens = generateTokens(user)
    
    const redirectUrl = new URL(`${process.env['CLIENT_URL'] || 'http://localhost:5173'}/auth/callback`)
    redirectUrl.searchParams.set('token', tokens.accessToken)
    redirectUrl.searchParams.set('refresh', tokens.refreshToken)
    
    res.redirect(redirectUrl.toString())
  })
)

// Microsoft OAuth  
authRoutes.get('/microsoft',
  passport.authenticate('microsoft')
)

authRoutes.get('/microsoft/callback',
  passport.authenticate('microsoft', { session: false, failureRedirect: `${process.env['CLIENT_URL'] || 'http://localhost:5173'}/login?error=oauth` }),
  asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any
    const tokens = generateTokens(user)
    
    const redirectUrl = new URL(`${process.env['CLIENT_URL'] || 'http://localhost:5173'}/auth/callback`)
    redirectUrl.searchParams.set('token', tokens.accessToken)
    redirectUrl.searchParams.set('refresh', tokens.refreshToken)
    
    res.redirect(redirectUrl.toString())
  })
)

// OAuth Provider Info (for frontend to know which providers are available)
authRoutes.get('/providers', (req: Request, res: Response) => {
  const providers = []
  
  if (process.env['GOOGLE_CLIENT_ID']) providers.push('google')
  if (process.env['FACEBOOK_CLIENT_ID']) providers.push('facebook')  
  if (process.env['MICROSOFT_CLIENT_ID']) providers.push('microsoft')
  
  res.json({
    success: true,
    data: providers
  })
})