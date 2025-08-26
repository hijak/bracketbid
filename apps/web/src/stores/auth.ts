import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
}

export interface Organization {
  id: string
  name: string
  slug: string
  plan: 'free' | 'pro'
  role: 'owner' | 'admin' | 'staff'
  memberCount: number
  eventsCount: number
  activeEvents: number
  createdAt: string
}

export interface ActivityItem {
  id: string
  action: string
  type: 'event' | 'tournament' | 'auction' | 'organization'
  timestamp: string
  user: string
  orgName?: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const organizations = ref<Organization[]>([])
  const recentActivity = ref<ActivityItem[]>([])
  const isLoading = ref(false)

  const isAuthenticated = computed(() => !!user.value)
  
  const login = async (email: string, password: string) => {
    isLoading.value = true
    try {
      // TODO: Replace with real API call
      console.log('Login:', { email, password })
      
      // Demo credentials
      if (email === 'demo@bracketbid.com' && password === 'password123') {
        user.value = {
          id: '1',
          email,
          name: 'Demo User'
        }
        await fetchOrganizations()
        await fetchRecentActivity()
      } else {
        throw new Error('Invalid credentials')
      }
    } catch (error) {
      console.error('Login failed:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const register = async (email: string, password: string, name: string) => {
    isLoading.value = true
    try {
      // TODO: API call
      console.log('Register:', { email, password, name })
      
      user.value = {
        id: '1',
        email,
        name
      }
    } catch (error) {
      console.error('Registration failed:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const logout = async () => {
    user.value = null
    organizations.value = []
    recentActivity.value = []
  }

  const fetchOrganizations = async () => {
    if (!user.value) return
    
    isLoading.value = true
    try {
      // TODO: API call - Mock comprehensive organization data
      organizations.value = [
        {
          id: '1',
          name: 'London Chess Club',
          slug: 'london-chess-club',
          plan: 'pro',
          role: 'owner',
          memberCount: 47,
          eventsCount: 12,
          activeEvents: 2,
          createdAt: '2024-01-15T00:00:00Z'
        },
        {
          id: '2',
          name: 'Community Center Events',
          slug: 'community-center-events',
          plan: 'free',
          role: 'admin',
          memberCount: 23,
          eventsCount: 5,
          activeEvents: 1,
          createdAt: '2024-02-20T00:00:00Z'
        },
        {
          id: '3',
          name: 'Charity Auction Society',
          slug: 'charity-auction-society',
          plan: 'pro',
          role: 'owner',
          memberCount: 156,
          eventsCount: 28,
          activeEvents: 3,
          createdAt: '2023-11-10T00:00:00Z'
        }
      ]
    } catch (error) {
      console.error('Failed to fetch organizations:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const fetchRecentActivity = async () => {
    if (!user.value) return
    
    try {
      // TODO: API call - Mock recent activity data
      recentActivity.value = [
        {
          id: '1',
          action: 'Created Spring Championship tournament',
          type: 'tournament',
          timestamp: '2024-03-15T14:30:00Z',
          user: 'Demo User',
          orgName: 'London Chess Club'
        },
        {
          id: '2',
          action: 'Started silent auction "Art for Good"',
          type: 'auction',
          timestamp: '2024-03-14T10:15:00Z',
          user: 'Demo User',
          orgName: 'Charity Auction Society'
        },
        {
          id: '3',
          action: 'Completed tournament "Winter Blitz"',
          type: 'tournament',
          timestamp: '2024-03-13T16:45:00Z',
          user: 'Demo User',
          orgName: 'London Chess Club'
        },
        {
          id: '4',
          action: 'Added new event "Community Fundraiser"',
          type: 'event',
          timestamp: '2024-03-12T09:20:00Z',
          user: 'Demo User',
          orgName: 'Community Center Events'
        },
        {
          id: '5',
          action: 'Updated organization settings',
          type: 'organization',
          timestamp: '2024-03-11T11:30:00Z',
          user: 'Demo User',
          orgName: 'London Chess Club'
        }
      ]
    } catch (error) {
      console.error('Failed to fetch recent activity:', error)
    }
  }

  return {
    user,
    organizations,
    recentActivity,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    fetchOrganizations,
    fetchRecentActivity
  }
})