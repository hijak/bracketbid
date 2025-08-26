<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
const orgId = route.params.orgId as string
const eventId = route.params.eventId as string
const auctionId = route.params.auctionId as string
</script>

<template>
  <main class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
    <div class="px-4 py-6 sm:px-0">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-2xl font-bold text-gray-900">Auctions</h2>
        <button class="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md">
          Create Auction
        </button>
      </div>
      
      <div v-if="!auctionId" class="bg-white shadow rounded-lg p-6">
        <div class="text-center py-8">
          <h3 class="text-lg font-medium text-gray-900 mb-2">No auctions yet</h3>
          <p class="text-gray-600 mb-4">Create your first silent auction to get started.</p>
          <button class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md">
            Create Silent Auction
          </button>
        </div>
      </div>
      
      <div v-else class="space-y-6">
        <!-- Auction header -->
        <div class="bg-white shadow rounded-lg p-6">
          <h3 class="text-xl font-bold text-gray-900 mb-2">Auction {{ auctionId }}</h3>
          <div class="flex space-x-4 text-sm text-gray-600">
            <span>Type: Silent Auction</span>
            <span>Lots: 25</span>
            <span>Active Bids: 47</span>
            <span>Status: Active</span>
          </div>
        </div>
        
        <!-- Auction content -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Lot list -->
          <div class="lg:col-span-2 bg-white shadow rounded-lg p-6">
            <div class="flex justify-between items-center mb-4">
              <h4 class="text-lg font-medium text-gray-900">Auction Lots</h4>
              <button class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm">
                Add Lot
              </button>
            </div>
            <div class="text-gray-500 text-center py-8">
              Auction lots will appear here
            </div>
          </div>
          
          <!-- Bidding activity -->
          <div class="bg-white shadow rounded-lg p-6">
            <h4 class="text-lg font-medium text-gray-900 mb-4">Recent Bids</h4>
            <div class="text-gray-500 text-center py-8">
              Recent bidding activity will appear here
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>