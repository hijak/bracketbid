<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import Badge from '@/components/ui/Badge.vue'
import Table from '@/components/ui/Table.vue'

const route = useRoute()
const orgId = route.params.orgId as string
const eventId = route.params.eventId as string
const tournamentId = route.params.tournamentId as string

// Mock tournament data
const tournament = ref({
  id: tournamentId || null,
  name: 'Spring Swiss Championship',
  format: 'Swiss',
  rounds: 5,
  currentRound: 3,
  players: 16,
  status: 'active'
})

const tournaments = ref([
  // Mock empty for now - would show list if no specific tournament
])

const standings = ref([
  { rank: 1, player: 'Alice Johnson', points: 2.5, wins: 2, losses: 0, draws: 1, buchholz: 7.5 },
  { rank: 2, player: 'Bob Smith', points: 2.0, wins: 2, losses: 1, draws: 0, buchholz: 7.0 },
  { rank: 3, player: 'Carol Davis', points: 2.0, wins: 2, losses: 1, draws: 0, buchholz: 6.5 },
  { rank: 4, player: 'David Wilson', points: 1.5, wins: 1, losses: 1, draws: 1, buchholz: 6.0 },
])

const currentMatches = ref([
  { id: 1, table: 1, white: 'Alice Johnson', black: 'Bob Smith', status: 'playing', round: 3 },
  { id: 2, table: 2, white: 'Carol Davis', black: 'David Wilson', status: 'playing', round: 3 },
])

const isViewingSpecificTournament = computed(() => !!tournamentId)
</script>

<template>
  <div class="min-h-screen bg-background">
    <main class="container mx-auto py-6 sm:px-6 lg:px-8">
      <div class="space-y-8">
        <!-- Tournament List View -->
        <div v-if="!isViewingSpecificTournament">
          <div class="flex items-center justify-between mb-6">
            <h1 class="text-3xl font-bold tracking-tight text-foreground">Tournaments</h1>
            <Button>
              <span class="mr-2">+</span>
              Create Tournament
            </Button>
          </div>
          
          <Card class="p-8">
            <div class="text-center space-y-6">
              <div class="w-16 h-16 bg-muted rounded-lg flex items-center justify-center mx-auto">
                <span class="text-3xl">🏆</span>
              </div>
              <div class="space-y-2">
                <h2 class="text-xl font-semibold text-foreground">No tournaments yet</h2>
                <p class="text-muted-foreground">Create your first tournament to get started with competitive play.</p>
              </div>
              <div class="flex justify-center space-x-4">
                <Button>
                  <span class="mr-2">⚡</span>
                  Swiss Tournament
                </Button>
                <Button variant="outline">
                  <span class="mr-2">🔄</span>
                  Round Robin
                </Button>
                <Button variant="outline">
                  <span class="mr-2">🏁</span>
                  Single Elimination
                </Button>
              </div>
            </div>
          </Card>
        </div>

        <!-- Specific Tournament View -->
        <div v-else class="space-y-8">
          <!-- Tournament Header -->
          <div class="flex items-start justify-between">
            <div class="space-y-1">
              <div class="flex items-center space-x-3">
                <h1 class="text-3xl font-bold tracking-tight text-foreground">{{ tournament.name }}</h1>
                <Badge :variant="tournament.status === 'active' ? 'default' : 'secondary'">
                  {{ tournament.status }}
                </Badge>
              </div>
              <div class="flex items-center space-x-4 text-sm text-muted-foreground">
                <span>📊 {{ tournament.format }}</span>
                <span>🎯 Round {{ tournament.currentRound }}/{{ tournament.rounds }}</span>
                <span>👥 {{ tournament.players }} players</span>
              </div>
            </div>
            <div class="flex space-x-3">
              <Button variant="outline" size="sm">
                Export Results
              </Button>
              <Button size="sm">
                Next Round
              </Button>
            </div>
          </div>

          <!-- Tournament Stats -->
          <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card class="p-6">
              <div class="flex items-center space-x-4">
                <div class="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <span class="text-lg">🎯</span>
                </div>
                <div>
                  <p class="text-sm text-muted-foreground">Current Round</p>
                  <p class="text-2xl font-bold text-foreground">{{ tournament.currentRound }}/{{ tournament.rounds }}</p>
                </div>
              </div>
            </Card>

            <Card class="p-6">
              <div class="flex items-center space-x-4">
                <div class="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <span class="text-lg">👥</span>
                </div>
                <div>
                  <p class="text-sm text-muted-foreground">Players</p>
                  <p class="text-2xl font-bold text-foreground">{{ tournament.players }}</p>
                </div>
              </div>
            </Card>

            <Card class="p-6">
              <div class="flex items-center space-x-4">
                <div class="w-10 h-10 bg-yellow-500/10 rounded-lg flex items-center justify-center">
                  <span class="text-lg">⚡</span>
                </div>
                <div>
                  <p class="text-sm text-muted-foreground">Active Matches</p>
                  <p class="text-2xl font-bold text-foreground">{{ currentMatches.length }}</p>
                </div>
              </div>
            </Card>

            <Card class="p-6">
              <div class="flex items-center space-x-4">
                <div class="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
                  <span class="text-lg">📊</span>
                </div>
                <div>
                  <p class="text-sm text-muted-foreground">Completed</p>
                  <p class="text-2xl font-bold text-foreground">{{ tournament.currentRound - 1 }}/{{ tournament.rounds }}</p>
                </div>
              </div>
            </Card>
          </div>

          <!-- Tournament Content -->
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <!-- Standings -->
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="text-xl font-semibold text-foreground">Current Standings</h2>
                <Button variant="outline" size="sm">Export</Button>
              </div>
              <Card class="p-6">
                <Table>
                  <thead class="[&_tr]:border-b">
                    <tr class="border-b transition-colors hover:bg-muted/50">
                      <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">#</th>
                      <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Player</th>
                      <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Pts</th>
                      <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">W-L-D</th>
                      <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Buch</th>
                    </tr>
                  </thead>
                  <tbody class="[&_tr:last-child]:border-0">
                    <tr v-for="player in standings" :key="player.rank" class="border-b transition-colors hover:bg-muted/50">
                      <td class="p-4 align-middle">
                        <Badge v-if="player.rank <= 3" variant="default" class="w-6 h-6 rounded-full p-0 flex items-center justify-center text-xs">
                          {{ player.rank }}
                        </Badge>
                        <span v-else class="font-medium">{{ player.rank }}</span>
                      </td>
                      <td class="p-4 align-middle font-medium">{{ player.player }}</td>
                      <td class="p-4 align-middle font-semibold">{{ player.points }}</td>
                      <td class="p-4 align-middle text-sm text-muted-foreground">{{ player.wins }}-{{ player.losses }}-{{ player.draws }}</td>
                      <td class="p-4 align-middle text-sm text-muted-foreground">{{ player.buchholz }}</td>
                    </tr>
                  </tbody>
                </Table>
              </Card>
            </div>

            <!-- Current Matches -->
            <div class="space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="text-xl font-semibold text-foreground">Round {{ tournament.currentRound }} Matches</h2>
                <Button variant="outline" size="sm">All Matches</Button>
              </div>
              <div class="space-y-4">
                <Card v-for="match in currentMatches" :key="match.id" class="p-6">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4">
                      <div class="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                        <span class="text-xs font-medium">{{ match.table }}</span>
                      </div>
                      <div class="space-y-1">
                        <div class="flex items-center space-x-2">
                          <span class="font-medium text-foreground">{{ match.white }}</span>
                          <span class="text-xs text-muted-foreground">vs</span>
                          <span class="font-medium text-foreground">{{ match.black }}</span>
                        </div>
                        <div class="text-xs text-muted-foreground">Table {{ match.table }} • Round {{ match.round }}</div>
                      </div>
                    </div>
                    <div class="flex items-center space-x-2">
                      <Badge variant="secondary">{{ match.status }}</Badge>
                      <Button variant="outline" size="sm">
                        Enter Result
                      </Button>
                    </div>
                  </div>
                </Card>

                <!-- Add more matches placeholder -->
                <Card class="p-6 border-dashed">
                  <div class="text-center py-4">
                    <p class="text-sm text-muted-foreground">{{ currentMatches.length }} active matches</p>
                    <Button variant="ghost" size="sm" class="mt-2">
                      View All Matches
                    </Button>
                  </div>
                </Card>
              </div>
            </div>
          </div>

          <!-- Tournament Actions -->
          <Card class="p-6">
            <div class="flex items-center justify-between">
              <div class="space-y-1">
                <h3 class="text-lg font-semibold text-foreground">Tournament Management</h3>
                <p class="text-sm text-muted-foreground">Manage players, rounds, and tournament settings</p>
              </div>
              <div class="flex space-x-3">
                <Button variant="outline" size="sm">Add Player</Button>
                <Button variant="outline" size="sm">Settings</Button>
                <Button size="sm">Generate Next Round</Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </main>
  </div>
</template>