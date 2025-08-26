import { db } from '../config/database'
import { organizations, organizationMembers, users } from '../db/schema'
import { eq, and } from 'drizzle-orm'
import { logger } from '../utils/logger'
import crypto from 'crypto'

export interface Organization {
  id: string
  name: string
  slug: string
  description?: string | null
  plan: string
  ownerId: string
  settings?: any | null
  createdAt: Date
  updatedAt: Date
}

export interface OrganizationMember {
  id: string
  organizationId: string
  userId: string
  role: 'owner' | 'admin' | 'staff' | 'member'
  invitedBy?: string | null
  joinedAt: Date
  createdAt: Date
}

export interface CreateOrganizationData {
  name: string
  slug: string
  description?: string
  plan?: string
}

export interface OrganizationWithMembers extends Organization {
  members: (OrganizationMember & { user: { id: string; name: string; email: string; avatar?: string | null } })[]
}

// Create organization
export async function createOrganization(
  userId: string,
  data: CreateOrganizationData
): Promise<Organization> {
  try {
    // Check if slug is already taken
    const existingOrg = await db.query.organizations.findFirst({
      where: eq(organizations.slug, data.slug),
    })

    if (existingOrg) {
      throw new Error('Organization slug already exists')
    }

    // Create organization
    const orgId = crypto.randomUUID()
    await db.insert(organizations).values({
      id: orgId,
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      plan: data.plan || 'free',
      ownerId: userId,
    })

    // Add creator as owner
    await db.insert(organizationMembers).values({
      organizationId: orgId,
      userId,
      role: 'owner',
    })

    // Fetch and return the created organization
    const created = await db.query.organizations.findFirst({
      where: eq(organizations.id, orgId),
    })

    if (!created) {
      throw new Error('Failed to create organization')
    }

    return created as Organization
  } catch (error) {
    logger.error('Create organization error:', error)
    throw error
  }
}

// Get user's organizations
export async function getUserOrganizations(userId: string): Promise<Organization[]> {
  try {
    const userOrgs = await db.query.organizationMembers.findMany({
      where: eq(organizationMembers.userId, userId),
      with: {
        organization: true,
      },
    })

    return userOrgs.map(om => om.organization as Organization)
  } catch (error) {
    logger.error('Get user organizations error:', error)
    throw error
  }
}

// Get organization by ID with member check
export async function getOrganization(
  orgId: string,
  userId: string
): Promise<OrganizationWithMembers | null> {
  try {
    // Check if user is a member of this organization
    const membership = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, userId)
      ),
    })

    if (!membership) {
      throw new Error('Access denied: Not a member of this organization')
    }

    // Get organization with members
    const org = await db.query.organizations.findFirst({
      where: eq(organizations.id, orgId),
    })

    if (!org) {
      return null
    }

    // Get all members
    const members = await db.query.organizationMembers.findMany({
      where: eq(organizationMembers.organizationId, orgId),
      with: {
        user: {
          columns: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    })

    return {
      ...org,
      members,
    } as OrganizationWithMembers
  } catch (error) {
    logger.error('Get organization error:', error)
    throw error
  }
}

// Update organization
export async function updateOrganization(
  orgId: string,
  userId: string,
  data: Partial<CreateOrganizationData>
): Promise<Organization> {
  try {
    // Check if user is owner or admin
    const membership = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, userId)
      ),
    })

    if (!membership || !['owner', 'admin'].includes(membership.role)) {
      throw new Error('Access denied: Insufficient permissions')
    }

    // If changing slug, check availability
    if (data.slug) {
      const existingOrg = await db.query.organizations.findFirst({
        where: and(
          eq(organizations.slug, data.slug),
          // Not the current org
          eq(organizations.id, orgId)
        ),
      })

      if (existingOrg && existingOrg.id !== orgId) {
        throw new Error('Organization slug already exists')
      }
    }

    // Update organization
    await db.update(organizations)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(organizations.id, orgId))

    // Fetch and return updated organization
    const updated = await db.query.organizations.findFirst({
      where: eq(organizations.id, orgId),
    })

    if (!updated) {
      throw new Error('Organization not found')
    }

    return updated as Organization
  } catch (error) {
    logger.error('Update organization error:', error)
    throw error
  }
}

// Add member to organization
export async function addOrganizationMember(
  orgId: string,
  inviterUserId: string,
  memberEmail: string,
  role: 'admin' | 'staff' | 'member' = 'member'
): Promise<OrganizationMember> {
  try {
    // Check if inviter has permission
    const inviterMembership = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, inviterUserId)
      ),
    })

    if (!inviterMembership || !['owner', 'admin'].includes(inviterMembership.role)) {
      throw new Error('Access denied: Insufficient permissions to invite members')
    }

    // Find user by email
    const user = await db.query.users.findFirst({
      where: eq(users.email, memberEmail),
    })

    if (!user) {
      throw new Error('User not found with this email')
    }

    // Check if already a member
    const existingMembership = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, user.id)
      ),
    })

    if (existingMembership) {
      throw new Error('User is already a member of this organization')
    }

    // Add member
    const newMember = await db.insert(organizationMembers).values({
      organizationId: orgId,
      userId: user.id,
      role,
      invitedBy: inviterUserId,
    })

    const memberId = (newMember[0].insertId as unknown) as string

    // Fetch and return the created membership
    const created = await db.query.organizationMembers.findFirst({
      where: eq(organizationMembers.id, memberId),
    })

    if (!created) {
      throw new Error('Failed to add organization member')
    }

    return created as OrganizationMember
  } catch (error) {
    logger.error('Add organization member error:', error)
    throw error
  }
}

// Update member role
export async function updateMemberRole(
  orgId: string,
  updaterUserId: string,
  memberUserId: string,
  newRole: 'admin' | 'staff' | 'member'
): Promise<OrganizationMember> {
  try {
    // Check if updater has permission
    const updaterMembership = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, updaterUserId)
      ),
    })

    if (!updaterMembership || !['owner', 'admin'].includes(updaterMembership.role)) {
      throw new Error('Access denied: Insufficient permissions to update member roles')
    }

    // Can't change owner role
    const memberMembership = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, memberUserId)
      ),
    })

    if (!memberMembership) {
      throw new Error('Member not found in organization')
    }

    if (memberMembership.role === 'owner') {
      throw new Error('Cannot change owner role')
    }

    // Update member role
    await db.update(organizationMembers)
      .set({
        role: newRole,
      })
      .where(and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, memberUserId)
      ))

    // Fetch and return updated membership
    const updated = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, memberUserId)
      ),
    })

    if (!updated) {
      throw new Error('Failed to update member role')
    }

    return updated as OrganizationMember
  } catch (error) {
    logger.error('Update member role error:', error)
    throw error
  }
}

// Remove member from organization
export async function removeOrganizationMember(
  orgId: string,
  removerUserId: string,
  memberUserId: string
): Promise<void> {
  try {
    // Check if remover has permission
    const removerMembership = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, removerUserId)
      ),
    })

    if (!removerMembership || !['owner', 'admin'].includes(removerMembership.role)) {
      throw new Error('Access denied: Insufficient permissions to remove members')
    }

    // Can't remove owner
    const memberMembership = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, memberUserId)
      ),
    })

    if (!memberMembership) {
      throw new Error('Member not found in organization')
    }

    if (memberMembership.role === 'owner') {
      throw new Error('Cannot remove organization owner')
    }

    // Remove member
    await db.delete(organizationMembers)
      .where(and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, memberUserId)
      ))

  } catch (error) {
    logger.error('Remove organization member error:', error)
    throw error
  }
}

// Delete organization (owner only)
export async function deleteOrganization(
  orgId: string,
  userId: string
): Promise<void> {
  try {
    // Check if user is owner
    const membership = await db.query.organizationMembers.findFirst({
      where: and(
        eq(organizationMembers.organizationId, orgId),
        eq(organizationMembers.userId, userId)
      ),
    })

    if (!membership || membership.role !== 'owner') {
      throw new Error('Access denied: Only organization owner can delete organization')
    }

    // Delete all members first
    await db.delete(organizationMembers)
      .where(eq(organizationMembers.organizationId, orgId))

    // Delete organization
    await db.delete(organizations)
      .where(eq(organizations.id, orgId))

  } catch (error) {
    logger.error('Delete organization error:', error)
    throw error
  }
}