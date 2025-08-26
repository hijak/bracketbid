<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import Badge from '@/components/ui/Badge.vue'
import Input from '@/components/ui/Input.vue'
import Label from '@/components/ui/Label.vue'

const route = useRoute()
const orgId = route.params.orgId as string

// Mock organization data
const organization = ref({
  id: orgId,
  name: 'Chess Club',
  slug: 'chess-club',
  plan: 'free',
  role: 'owner',
  memberCount: 1,
  eventsCount: 0,
  activeEvents: 0
})

const events = ref([
  // Mock empty for now
])

const recentActivity = ref([
  { id: 1, action: 'Organization created', timestamp: '2024-01-15T10:00:00Z', user: 'Demo User' },
])
</script>

<template>
  <div class="min-h-screen bg-background">
    <main class="container mx-auto py-6 sm:px-6 lg:px-8">
      <div class="space-y-8">
        <!-- Organization Header -->
        <div class="flex items-start justify-between">
          <div class="space-y-1">
            <div class="flex items-center space-x-3">
              <h1 class="text-3xl font-bold tracking-tight text-foreground">{{ organization.name }}</h1>
              <Badge :variant="organization.plan === 'pro' ? 'default' : 'secondary'">
                {{ organization.plan === 'pro' ? 'Pro' : 'Free' }}
              </Badge>
            </div>
            <p class="text-muted-foreground">{{ organization.slug }}</p>
          </div>
          <div class="flex space-x-3">
            <Button variant="outline" size="sm">
              Settings
            </Button>
            <Button size="sm">
              <span class="mr-2">+</span>
              Create Event
            </Button>
          </div>
        </div>

        <!-- Stats Grid -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card class="p-6">
            <div class="flex items-center space-x-4">
              <div class="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <span class="text-lg">📅</span>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Total Events</p>
                <p class="text-2xl font-bold text-foreground">{{ organization.eventsCount }}</p>
              </div>
            </div>
          </Card>

          <Card class="p-6">
            <div class="flex items-center space-x-4">
              <div class="w-10 h-10 bg-secondary/50 rounded-lg flex items-center justify-center">
                <span class="text-lg">⚡</span>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Active Events</p>
                <p class="text-2xl font-bold text-foreground">{{ organization.activeEvents }}</p>
              </div>
            </div>
          </Card>

          <Card class="p-6">
            <div class="flex items-center space-x-4">
              <div class="w-10 h-10 bg-accent/50 rounded-lg flex items-center justify-center">
                <span class="text-lg">👥</span>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Members</p>
                <p class="text-2xl font-bold text-foreground">{{ organization.memberCount }}</p>
              </div>
            </div>
          </Card>

          <Card class="p-6">
            <div class="flex items-center space-x-4">
              <div class="w-10 h-10 bg-muted rounded-lg flex items-center justify-center">
                <span class="text-lg">⭐</span>
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Your Role</p>
                <p class="text-sm font-semibold text-foreground capitalize">{{ organization.role }}</p>
              </div>
            </div>
          </Card>
        </div>

        <!-- Events Section -->
        <div class="space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold text-foreground">Events</h2>
            <Button size="sm">
              <span class="mr-2">+</span>
              Create Event
            </Button>
          </div>

          <div v-if="events.length === 0">
            <Card class="p-8">
              <div class="text-center space-y-4">
                <div class="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto">
                  <span class="text-2xl">📅</span>
                </div>
                <div class="space-y-2">
                  <h3 class="text-lg font-semibold text-foreground">No events yet</h3>
                  <p class="text-sm text-muted-foreground">Create your first tournament or auction to get started.</p>
                </div>
                <div class="flex justify-center space-x-3">
                  <Button>
                    <span class="mr-2">🏆</span>
                    Create Tournament
                  </Button>
                  <Button variant="outline">
                    <span class="mr-2">🎯</span>
                    Create Auction
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <!-- Event cards will go here -->
          </div>
        </div>

        <!-- Organization Settings -->
        <div class="space-y-4">
          <h2 class="text-xl font-semibold text-foreground">Organization Settings</h2>
          <Card class="p-6">
            <div class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-2">
                  <Label for="orgName">Organization Name</Label>
                  <Input
                    id="orgName"
                    :model-value="organization.name"
                    placeholder="Enter organization name"
                  />
                </div>
                <div class="space-y-2">
                  <Label for="orgSlug">Organization Slug</Label>
                  <Input
                    id="orgSlug"
                    :model-value="organization.slug"
                    placeholder="organization-slug"
                  />
                </div>
              </div>
              
              <div class="flex justify-between items-center pt-4 border-t">
                <div class="space-y-1">
                  <p class="text-sm font-medium text-foreground">Plan</p>
                  <p class="text-xs text-muted-foreground">
                    {{ organization.plan === 'pro' ? 'You have access to all features' : 'Limited to 1 active event, 10 lots' }}
                  </p>
                </div>
                <Button v-if="organization.plan === 'free'" variant="outline" size="sm">
                  Upgrade to Pro
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <!-- Recent Activity -->
        <div class="space-y-4">
          <h2 class="text-xl font-semibold text-foreground">Recent Activity</h2>
          <Card class="p-6">
            <div class="space-y-4">
              <div v-for="activity in recentActivity" :key="activity.id" class="flex items-center space-x-4 py-3">
                <div class="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                  <span class="text-xs">📝</span>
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