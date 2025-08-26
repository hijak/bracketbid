import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue')
  },
  {
    path: '/login',
    name: 'login', 
    component: () => import('@/views/auth/LoginView.vue')
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/views/auth/RegisterView.vue')
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orgs/:orgId',
    component: () => import('@/views/org/OrgLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'org',
        component: () => import('@/views/org/OrgDashboard.vue')
      },
      {
        path: 'events/:eventId',
        component: () => import('@/views/event/EventLayout.vue'),
        children: [
          {
            path: '',
            name: 'event',
            component: () => import('@/views/event/EventDashboard.vue')
          },
          {
            path: 'tournaments/:tournamentId?',
            name: 'tournaments',
            component: () => import('@/views/tournament/TournamentView.vue')
          },
          {
            path: 'auctions/:auctionId?',
            name: 'auctions', 
            component: () => import('@/views/auction/AuctionView.vue')
          }
        ]
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Auth guard (will be set up after store is available)
router.beforeEach((to, from, next) => {
  // For now, allow all routes - we'll check auth in components
  // TODO: Implement proper auth guard once store is initialized
  next()
})

export default router