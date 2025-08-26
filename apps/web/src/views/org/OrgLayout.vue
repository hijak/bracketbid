<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
const orgId = route.params.orgId as string
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Organization Header -->
    <header class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center space-x-4">
            <router-link to="/dashboard" class="text-gray-500 hover:text-gray-700">
              ← Dashboard
            </router-link>
            <h1 class="text-xl font-semibold">Organization ({{ orgId }})</h1>
          </div>
        </div>
      </div>
    </header>

    <!-- Organization Content -->
    <router-view />
  </div>
</template>