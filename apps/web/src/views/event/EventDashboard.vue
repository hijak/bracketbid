<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import Badge from '@/components/ui/Badge.vue'

const route = useRoute()
const orgId = route.params.orgId as string
const eventId = route.params.eventId as string

// Mock event data
const event = ref({
  id: eventId,
  name: 'Spring Championship 2024',
  venue: 'Community Center',
  startDate: '2024-03-15',
  endDate: '2024-03-17',
  code: 'SPRING24',
  status: 'active'
})

const stats = ref({
  tournaments: 0,
  auctions: 0,
  participants: 0,
  totalBids: 0
})

const recentActivity = ref([
  { id: 1, action: 'Event created', timestamp: '2024-01-15T10:00:00Z', user: 'Demo User', type: 'event' },
])
</script>

<template>
  <div class="min-h-screen bg-background">
    <main class="container mx-auto py-6 sm:px-6 lg:px-8">
      <div class="space-y-8">
        <!-- Event Header -->
        <div class="flex items-start justify-between">
          <div class="space-y-1">
            <div class="flex items-center space-x-3">
              <h1 class="text-3xl font-bold tracking-tight text-foreground">{{ event.name }}</h1>
              <Badge :variant="event.status === 'active' ? 'default' : 'secondary'">
                {{ event.status }}
              </Badge>
            </div>
            <div class="flex items-center space-x-4 text-sm text-muted-foreground">
              <span>📍 {{ event.venue }}</span>
              <span>📅 {{ event.startDate }} - {{ event.endDate }}</span>
              <span>🎫 Code: {{ event.code }}</span>
            </div>
          </div>
          <div class="flex space-x-3">
            <Button variant="outline" size="sm">
              Settings
            </Button>
            <Button size="sm">
              <span class="mr-2">🏆</span>
              Create Tournament
            </Button>
            <Button variant="secondary" size="sm">
              <span class="mr-2">🎯</span>
              Create Auction
            </Button>
          </div>
        </div>

        <!-- Stats Grid -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card class="p-6">
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <span class="text-2xl">🏆</span>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Tournaments</p>
                <p class="text-3xl font-bold text-foreground">{{ stats.tournaments }}</p>
              </div>
            </div>
          </Card>

          <Card class="p-6">
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <span class="text-2xl">🎯</span>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Auctions</p>
                <p class="text-3xl font-bold text-foreground">{{ stats.auctions }}</p>
              </div>
            </div>
          </Card>

          <Card class="p-6">
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                <span class="text-2xl">👥</span>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Participants</p>
                <p class="text-3xl font-bold text-foreground">{{ stats.participants }}</p>
              </div>
            </div>
          </Card>

          <Card class="p-6">
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <span class="text-2xl">💰</span>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Total Bids</p>
                <p class="text-3xl font-bold text-foreground">£{{ stats.totalBids }}</p>
              </div>
            </div>
          </Card>
        </div>

        <!-- Quick Actions -->
        <div class="space-y-4">
          <h2 class="text-xl font-semibold text-foreground">Get Started</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card class="p-6 cursor-pointer hover:shadow-md transition-all group border-2 hover:border-primary/20">
              <div class="space-y-4">
                <div class="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <span class="text-2xl">🏆</span>
                </div>
                <div class="space-y-2">
                  <h3 class="text-lg font-semibold text-foreground">Create Tournament</h3>
                  <p class="text-sm text-muted-foreground">Set up Swiss, Round-Robin, or Single Elimination tournaments with live scoring and bracket generation.</p>
                </div>
                <div class="flex space-x-2">
                  <Button size="sm">Swiss</Button>
                  <Button variant="outline" size="sm">Round-Robin</Button>
                  <Button variant="outline" size="sm">Single Elim</Button>
                </div>
              </div>
            </Card>

            <Card class="p-6 cursor-pointer hover:shadow-md transition-all group border-2 hover:border-primary/20">
              <div class="space-y-4">
                <div class="w-12 h-12 bg-secondary/50 rounded-lg flex items-center justify-center group-hover:bg-secondary/70 transition-colors">
                  <span class="text-2xl">🎯</span>
                </div>
                <div class="space-y-2">
                  <h3 class="text-lg font-semibold text-foreground">Create Auction</h3>
                  <p class="text-sm text-muted-foreground">Set up silent auctions with real-time bidding, soft-close protection, and automated winner notifications.</p>
                </div>
                <div class="flex space-x-2">
                  <Button size="sm">Silent Auction</Button>
                  <Button variant="outline" size="sm">Import Lots</Button>
                </div>
              </div>
            </Card>
          </div>
        </div>

        <!-- Event Management -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <!-- Tournaments -->
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-xl font-semibold text-foreground">Tournaments</h2>
              <Button variant="outline" size="sm">View All</Button>
            </div>
            <Card class="p-6">
              <div class="text-center py-8 space-y-4">
                <div class="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto">
                  <span class="text-2xl">🏆</span>
                </div>
                <div class="space-y-2">
                  <h3 class="font-semibold text-foreground">No tournaments yet</h3>
                  <p class="text-sm text-muted-foreground">Create your first tournament to get started</p>
                </div>
                <Button size="sm">Create Tournament</Button>
              </div>
            </Card>
          </div>

          <!-- Auctions -->
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-xl font-semibold text-foreground">Auctions</h2>
              <Button variant="outline" size="sm">View All</Button>
            </div>
            <Card class="p-6">
              <div class="text-center py-8 space-y-4">
                <div class="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto">
                  <span class="text-2xl">🎯</span>
                </div>
                <div class="space-y-2">
                  <h3 class="font-semibold text-foreground">No auctions yet</h3>
                  <p class="text-sm text-muted-foreground">Create your first auction to get started</p>
                </div>
                <Button size="sm">Create Auction</Button>
              </div>
            </Card>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="space-y-4">
          <h2 class="text-xl font-semibold text-foreground">Recent Activity</h2>
          <Card class="p-6">
            <div class="space-y-4">
              <div v-for="activity in recentActivity" :key="activity.id" class="flex items-center space-x-4 py-3">
                <div class="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                  <span class="text-xs">📅</span>
                </div>
                <div class="flex-1">
                  <p class="text-sm font-medium text-foreground">{{ activity.action }}</p>
                  <p class="text-xs text-muted-foreground">by {{ activity.user }}</p>
                </div>
                <div class="text-xs text-muted-foreground">
                  {{ new Date(activity.timestamp).toLocaleDateString() }}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </main>
  </div>
</template>