import { Router, Request, Response } from 'express'
import { z } from 'zod'
import { asyncHandler, createApiError } from '../middleware/errorHandler'
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth'
import {
  createOrganization,
  getUserOrganizations,
  getOrganization,
  updateOrganization,
  addOrganizationMember,
  updateMemberRole,
  removeOrganizationMember,
  deleteOrganization
} from '../services/organizations'

export const organizationRoutes = Router()

// Apply authentication to all routes
organizationRoutes.use(authenticateToken)

// Validation schemas
const createOrgSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name too long'),
  slug: z.string().min(3, 'Slug must be at least 3 characters').max(50, 'Slug too long')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  description: z.string().max(1000, 'Description too long').optional(),
  plan: z.enum(['free', 'pro']).optional()
})

const updateOrgSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name too long').optional(),
  slug: z.string().min(3, 'Slug must be at least 3 characters').max(50, 'Slug too long')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens').optional(),
  description: z.string().max(1000, 'Description too long').optional(),
  plan: z.enum(['free', 'pro']).optional()
})

const addMemberSchema = z.object({
  email: z.string().email('Invalid email address'),
  role: z.enum(['admin', 'staff', 'member']).default('member')
})

const updateRoleSchema = z.object({
  role: z.enum(['admin', 'staff', 'member'])
})

// GET /api/organizations - Get user's organizations
organizationRoutes.get('/', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }

  const organizations = await getUserOrganizations(req.user.id)
  
  res.json({
    success: true,
    data: organizations
  })
}))

// POST /api/organizations - Create new organization
organizationRoutes.post('/', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }

  const validation = createOrgSchema.safeParse(req.body)
  
  if (!validation.success) {
    throw createApiError(validation.error.errors[0]?.message || 'Invalid input', 400)
  }

  const { name, slug, description, plan } = validation.data

  try {
    const organization = await createOrganization(req.user.id, {
      name,
      slug,
      description,
      plan
    })

    res.status(201).json({
      success: true,
      message: 'Organization created successfully',
      data: organization
    })
  } catch (error: any) {
    if (error.message === 'Organization slug already exists') {
      throw createApiError('Organization slug already exists', 409)
    }
    throw error
  }
}))

// GET /api/organizations/:id - Get organization by ID
organizationRoutes.get('/:id', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }

  const orgId = req.params['id']
  if (!orgId) {
    throw createApiError('Organization ID is required', 400)
  }

  try {
    const organization = await getOrganization(orgId, req.user.id)
    
    if (!organization) {
      throw createApiError('Organization not found', 404)
    }

    res.json({
      success: true,
      data: organization
    })
  } catch (error: any) {
    if (error.message.includes('Access denied')) {
      throw createApiError('Access denied', 403)
    }
    throw error
  }
}))

// PUT /api/organizations/:id - Update organization
organizationRoutes.put('/:id', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }

  const orgId = req.params['id']
  if (!orgId) {
    throw createApiError('Organization ID is required', 400)
  }

  const validation = updateOrgSchema.safeParse(req.body)
  
  if (!validation.success) {
    throw createApiError(validation.error.errors[0]?.message || 'Invalid input', 400)
  }

  try {
    const organization = await updateOrganization(orgId, req.user.id, validation.data)

    res.json({
      success: true,
      message: 'Organization updated successfully',
      data: organization
    })
  } catch (error: any) {
    if (error.message.includes('Access denied')) {
      throw createApiError('Access denied', 403)
    }
    if (error.message === 'Organization slug already exists') {
      throw createApiError('Organization slug already exists', 409)
    }
    throw error
  }
}))

// POST /api/organizations/:id/members - Add member to organization
organizationRoutes.post('/:id/members', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }

  const orgId = req.params['id']
  if (!orgId) {
    throw createApiError('Organization ID is required', 400)
  }

  const validation = addMemberSchema.safeParse(req.body)
  
  if (!validation.success) {
    throw createApiError(validation.error.errors[0]?.message || 'Invalid input', 400)
  }

  const { email, role } = validation.data

  try {
    const member = await addOrganizationMember(orgId, req.user.id, email, role)

    res.status(201).json({
      success: true,
      message: 'Member added successfully',
      data: member
    })
  } catch (error: any) {
    if (error.message.includes('Access denied')) {
      throw createApiError('Access denied', 403)
    }
    if (error.message === 'User not found with this email') {
      throw createApiError('User not found with this email', 404)
    }
    if (error.message === 'User is already a member of this organization') {
      throw createApiError('User is already a member of this organization', 409)
    }
    throw error
  }
}))

// PUT /api/organizations/:id/members/:userId - Update member role
organizationRoutes.put('/:id/members/:userId', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }

  const orgId = req.params['id']
  const memberUserId = req.params['userId']
  
  if (!orgId || !memberUserId) {
    throw createApiError('Organization ID and User ID are required', 400)
  }

  const validation = updateRoleSchema.safeParse(req.body)
  
  if (!validation.success) {
    throw createApiError(validation.error.errors[0]?.message || 'Invalid input', 400)
  }

  const { role } = validation.data

  try {
    const member = await updateMemberRole(orgId, req.user.id, memberUserId, role)

    res.json({
      success: true,
      message: 'Member role updated successfully',
      data: member
    })
  } catch (error: any) {
    if (error.message.includes('Access denied')) {
      throw createApiError('Access denied', 403)
    }
    if (error.message === 'Member not found in organization') {
      throw createApiError('Member not found in organization', 404)
    }
    if (error.message === 'Cannot change owner role') {
      throw createApiError('Cannot change owner role', 400)
    }
    throw error
  }
}))

// DELETE /api/organizations/:id/members/:userId - Remove member from organization
organizationRoutes.delete('/:id/members/:userId', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }

  const orgId = req.params['id']
  const memberUserId = req.params['userId']
  
  if (!orgId || !memberUserId) {
    throw createApiError('Organization ID and User ID are required', 400)
  }

  try {
    await removeOrganizationMember(orgId, req.user.id, memberUserId)

    res.json({
      success: true,
      message: 'Member removed successfully'
    })
  } catch (error: any) {
    if (error.message.includes('Access denied')) {
      throw createApiError('Access denied', 403)
    }
    if (error.message === 'Member not found in organization') {
      throw createApiError('Member not found in organization', 404)
    }
    if (error.message === 'Cannot remove organization owner') {
      throw createApiError('Cannot remove organization owner', 400)
    }
    throw error
  }
}))

// DELETE /api/organizations/:id - Delete organization
organizationRoutes.delete('/:id', asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    throw createApiError('User not authenticated', 401)
  }

  const orgId = req.params['id']
  if (!orgId) {
    throw createApiError('Organization ID is required', 400)
  }

  try {
    await deleteOrganization(orgId, req.user.id)

    res.json({
      success: true,
      message: 'Organization deleted successfully'
    })
  } catch (error: any) {
    if (error.message.includes('Access denied')) {
      throw createApiError('Access denied: Only organization owner can delete organization', 403)
    }
    throw error
  }
}))