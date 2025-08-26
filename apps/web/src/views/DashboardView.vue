<script setup lang="ts">
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import Badge from '@/components/ui/Badge.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import ThemeCustomizer from '@/components/ui/ThemeCustomizer.vue'

const router = useRouter()
const authStore = useAuthStore()

onMounted(() => {
  authStore.fetchOrganizations()
})

const handleLogout = async () => {
  await authStore.logout()
  router.push('/')
}

const formatDate = (timestamp: string) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))
  
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`
  } else if (diffInMinutes < 1440) {
    return `${Math.floor(diffInMinutes / 60)}h ago`
  } else if (diffInMinutes < 10080) {
    return `${Math.floor(diffInMinutes / 1440)}d ago`
  } else {
    return date.toLocaleDateString()
  }
}

const totalStats = computed(() => {
  return authStore.organizations.reduce((acc, org) => {
    acc.totalOrgs += 1
    acc.totalMembers += org.memberCount
    acc.totalEvents += org.eventsCount
    acc.activeEvents += org.activeEvents
    return acc
  }, {
    totalOrgs: 0,
    totalMembers: 0,
    totalEvents: 0,
    activeEvents: 0
  })
})
</script>

<template>
  <div class="min-h-screen bg-background">
    <!-- Header -->
    <header class="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div class="container mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex h-16 items-center justify-between">
          <div class="flex items-center space-x-4">
            <h1 class="text-xl font-semibold text-foreground">BracketBid</h1>
            <Badge variant="secondary" class="text-xs">Dashboard</Badge>
          </div>
          <div class="flex items-center space-x-4">
            <div class="flex items-center space-x-2">
              <ThemeToggle />
              <ThemeCustomizer />
            </div>
            <div class="flex items-center space-x-3">
              <span class="text-sm text-muted-foreground">{{ authStore.user?.name }}</span>
              <Button
                variant="ghost"
                size="sm"
                @click="handleLogout"
              >
                Sign out
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Main content -->
    <main class="container mx-auto py-6 sm:px-6 lg:px-8">
      <div class="space-y-8">
        <!-- Welcome Section -->
        <div class="space-y-2">
          <h2 class="text-3xl font-bold tracking-tight text-foreground">
            Welcome back, {{ authStore.user?.name?.split(' ')[0] }}
          </h2>
          <p class="text-muted-foreground">
            Manage your tournaments and auctions from your dashboard
          </p>
        </div>

        <!-- Overview Stats -->
        <div v-if="authStore.organizations.length > 0" class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card class="p-6">
            <div class="space-y-2">
              <p class="text-sm text-muted-foreground">Organizations</p>
              <p class="text-2xl font-bold text-foreground">{{ totalStats.totalOrgs }}</p>
            </div>
          </Card>
          
          <Card class="p-6">
            <div class="space-y-2">
              <p class="text-sm text-muted-foreground">Total Members</p>
              <p class="text-2xl font-bold text-foreground">{{ totalStats.totalMembers }}</p>
            </div>
          </Card>
          
          <Card class="p-6">
            <div class="space-y-2">
              <p class="text-sm text-muted-foreground">Total Events</p>
              <p class="text-2xl font-bold text-foreground">{{ totalStats.totalEvents }}</p>
            </div>
          </Card>
          
          <Card class="p-6">
            <div class="space-y-2">
              <p class="text-sm text-muted-foreground">Active Events</p>
              <p class="text-2xl font-bold text-primary">{{ totalStats.activeEvents }}</p>
            </div>
          </Card>
        </div>

        <!-- Organizations Section -->
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-semibold text-foreground">Your Organizations</h3>
            <Button size="sm">
              <span class="mr-2">+</span>
              Create Organization
            </Button>
          </div>
          
          <div v-if="authStore.organizations.length === 0" class="text-center py-12">
            <Card class="max-w-md mx-auto p-8">
              <div class="space-y-4">
                <div class="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto">
                  <span class="text-2xl">🏢</span>
                </div>
                <div class="space-y-2">
                  <h3 class="text-lg font-semibold text-foreground">No organizations yet</h3>
                  <p class="text-sm text-muted-foreground">Create your first organization to get started with tournaments and auctions.</p>
                </div>
                <Button>
                  <span class="mr-2">+</span>
                  Create Organization
                </Button>
              </div>
            </Card>
          </div>
          
          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card 
              v-for="org in authStore.organizations"
              :key="org.id"
              class="group hover:shadow-md transition-shadow cursor-pointer border-2 hover:border-primary/20"
            >
              <div class="p-6">
                <div class="flex items-start justify-between mb-4">
                  <div class="flex-1">
                    <h3 class="text-lg font-semibold text-foreground mb-1">{{ org.name }}</h3>
                    <p class="text-sm text-muted-foreground">{{ org.slug }}</p>
                  </div>
                  <Badge :variant="org.role === 'owner' ? 'default' : 'secondary'">
                    {{ org.role }}
                  </Badge>
                </div>
                
                <div class="space-y-3">
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-muted-foreground">Plan</span>
                    <Badge :variant="org.plan === 'pro' ? 'default' : 'secondary'">
                      {{ org.plan === 'pro' ? 'Pro' : 'Free' }}
                    </Badge>
                  </div>
                  
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-muted-foreground">Members</span>
                    <span class="font-medium text-foreground">{{ org.memberCount }}</span>
                  </div>
                  
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-muted-foreground">Total Events</span>
                    <span class="font-medium text-foreground">{{ org.eventsCount }}</span>
                  </div>
                  
                  <div class="flex items-center justify-between text-sm">
                    <span class="text-muted-foreground">Active Events</span>
                    <span class="font-medium text-foreground">{{ org.activeEvents }}</span>
                  </div>
                </div>
              </div>
              
              <div class="border-t bg-muted/20 px-6 py-4">
                <router-link 
                  :to="`/orgs/${org.id}`"
                  class="inline-flex items-center text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  View organization
                  <span class="ml-1">→</span>
                </router-link>
              </div>
            </Card>
          </div>
        </div>
        
        <!-- Quick Actions -->
        <div class="space-y-4">
          <h3 class="text-xl font-semibold text-foreground">Quick Actions</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card class="group cursor-pointer hover:shadow-md transition-all hover:border-primary/20 border-2">
              <div class="p-6">
                <div class="flex items-start space-x-4">
                  <div class="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <span class="text-lg">🏆</span>
                  </div>
                  <div class="flex-1">
                    <h4 class="font-semibold text-foreground mb-1">Create Event</h4>
                    <p class="text-sm text-muted-foreground">Start a new tournament or auction for your organization</p>
                  </div>
                </div>
              </div>
            </Card>
            
            <Card class="group cursor-pointer hover:shadow-md transition-all hover:border-primary/20 border-2">
              <div class="p-6">
                <div class="flex items-start space-x-4">
                  <div class="w-10 h-10 bg-secondary/50 rounded-lg flex items-center justify-center group-hover:bg-secondary/70 transition-colors">
                    <span class="text-lg">🎯</span>
                  </div>
                  <div class="flex-1">
                    <h4 class="font-semibold text-foreground mb-1">Join Event</h4>
                    <p class="text-sm text-muted-foreground">Enter an event code to participate as player or bidder</p>
                  </div>
                </div>
              </div>
            </Card>
            
            <Card class="group cursor-pointer hover:shadow-md transition-all hover:border-primary/20 border-2">
              <div class="p-6">
                <div class="flex items-start space-x-4">
                  <div class="w-10 h-10 bg-accent/50 rounded-lg flex items-center justify-center group-hover:bg-accent/70 transition-colors">
                    <span class="text-lg">📊</span>
                  </div>
                  <div class="flex-1">
                    <h4 class="font-semibold text-foreground mb-1">View Reports</h4>
                    <p class="text-sm text-muted-foreground">Access tournament standings and auction results</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-semibold text-foreground">Recent Activity</h3>
            <Button variant="outline" size="sm">View All</Button>
          </div>
          <Card class="p-6">
            <div v-if="authStore.recentActivity.length === 0" class="text-center py-8">
              <div class="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
                <span class="text-2xl">📈</span>
              </div>
              <h4 class="font-medium text-foreground mb-2">No recent activity</h4>
              <p class="text-sm text-muted-foreground mb-4">
                Create your first organization and event to see activity here
              </p>
              <Button variant="outline" size="sm">
                Get Started
              </Button>
            </div>
            
            <div v-else class="space-y-4">
              <div 
                v-for="activity in authStore.recentActivity.slice(0, 5)" 
                :key="activity.id"
                class="flex items-start space-x-4 py-3 border-b border-border/50 last:border-0"
              >
                <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1" 
                     :class="{
                       'bg-blue-500/10': activity.type === 'tournament',
                       'bg-green-500/10': activity.type === 'auction',
                       'bg-yellow-500/10': activity.type === 'event',
                       'bg-purple-500/10': activity.type === 'organization'
                     }">
                  <span class="text-xs">
                    {{ activity.type === 'tournament' ? '🏆' : 
                       activity.type === 'auction' ? '🎯' : 
                       activity.type === 'event' ? '📅' : '🏢' }}
                  </span>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-medium text-foreground leading-5">{{ activity.action }}</p>
                  <div class="flex items-center space-x-2 mt-1">
                    <p class="text-xs text-muted-foreground">{{ activity.orgName }}</p>
                    <span class="text-xs text-muted-foreground">•</span>
                    <p class="text-xs text-muted-foreground">{{ formatDate(activity.timestamp) }}</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </main>
  </div>
</template>