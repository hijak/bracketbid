import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config/database'
import { createApiError } from './errorHandler'

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string
    email: string
    name: string
    avatar?: string
  }
}

export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return next(createApiError('Access token required', 401))
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret) as any
    ;(req as AuthenticatedRequest).user = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      avatar: decoded.avatar
    }
    next()
  } catch (error) {
    return next(createApiError('Invalid or expired token', 403))
  }
}

export const optionalAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return next()
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret) as any
    ;(req as AuthenticatedRequest).user = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      avatar: decoded.avatar
    }
  } catch (error) {
    // Ignore invalid tokens for optional auth
  }
  
  next()
}