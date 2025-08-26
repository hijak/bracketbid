<script setup lang="ts">
import { RouterLink } from 'vue-router'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import ThemeCustomizer from '@/components/ui/ThemeCustomizer.vue'
</script>

<template>
  <div class="min-h-screen bg-background flex flex-col items-center justify-center py-12 px-4 relative">
    <!-- Theme Controls -->
    <div class="absolute top-4 right-4 flex gap-2">
      <ThemeToggle />
      <ThemeCustomizer />
    </div>
    
    <div class="w-full max-w-2xl space-y-8">
      <!-- Hero Section -->
      <div class="text-center space-y-4">
        <h1 class="text-5xl font-bold tracking-tight text-foreground">
          BracketBid
        </h1>
        <p class="text-xl text-muted-foreground max-w-lg mx-auto">
          Tournament management and silent auction platform for clubs, PTAs, and events
        </p>
      </div>

      <!-- CTA Buttons -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center max-w-sm mx-auto">
        <RouterLink to="/login" class="flex-1">
          <Button variant="primary" class="w-full" size="lg">
            Sign In
          </Button>
        </RouterLink>
        
        <RouterLink to="/register" class="flex-1">
          <Button variant="outline" class="w-full" size="lg">
            Get Started
          </Button>
        </RouterLink>
      </div>

      <!-- Demo Notice -->
      <div class="text-center">
        <p class="text-sm text-muted-foreground bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg p-3 inline-block">
          🎯 <strong>Try the demo:</strong> Use <code class="bg-blue-100 dark:bg-blue-900 px-1 rounded">demo@bracketbid.com</code> / <code class="bg-blue-100 dark:bg-blue-900 px-1 rounded">password123</code>
        </p>
      </div>
      
      <!-- Features Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
        <Card class="p-6 text-center">
          <div class="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
            <span class="text-2xl">🏆</span>
          </div>
          <h3 class="font-semibold text-foreground mb-2">Tournament Management</h3>
          <p class="text-sm text-muted-foreground">
            Swiss pairing, Round-Robin, and Single Elimination tournaments with live scoring
          </p>
        </Card>
        
        <Card class="p-6 text-center">
          <div class="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
            <span class="text-2xl">🎯</span>
          </div>
          <h3 class="font-semibold text-foreground mb-2">Silent Auctions</h3>
          <p class="text-sm text-muted-foreground">
            Real-time bidding with soft-close protection and automated winner notifications
          </p>
        </Card>
        
        <Card class="p-6 text-center">
          <div class="w-12 h-12 bg-muted rounded-lg flex items-center justify-center mx-auto mb-4">
            <span class="text-2xl">📱</span>
          </div>
          <h3 class="font-semibold text-foreground mb-2">Live Updates</h3>
          <p class="text-sm text-muted-foreground">
            Real-time scoreboards and auction status updates across all devices
          </p>
        </Card>
      </div>

      <!-- Footer -->
      <div class="text-center pt-8 border-t border-border">
        <p class="text-sm text-muted-foreground">
          Perfect for chess clubs, school PTAs, fundraising events, and gaming tournaments
        </p>
      </div>
    </div>
  </div>
</template>