<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
const orgId = route.params.orgId as string
const eventId = route.params.eventId as string
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Event Header -->
    <header class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center space-x-4">
            <router-link :to="`/orgs/${orgId}`" class="text-gray-500 hover:text-gray-700">
              ← Organization
            </router-link>
            <h1 class="text-xl font-semibold">Event ({{ eventId }})</h1>
          </div>
          <div class="flex items-center space-x-6">
            <router-link 
              :to="`/orgs/${orgId}/events/${eventId}/tournaments`"
              class="text-gray-600 hover:text-gray-900 font-medium"
            >
              Tournaments
            </router-link>
            <router-link 
              :to="`/orgs/${orgId}/events/${eventId}/auctions`"
              class="text-gray-600 hover:text-gray-900 font-medium"
            >
              Auctions
            </router-link>
          </div>
        </div>
      </div>
    </header>

    <!-- Event Content -->
    <router-view />
  </div>
</template>