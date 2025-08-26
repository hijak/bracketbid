<script setup lang="ts">
import { computed } from 'vue'
import { useThemeStore } from '@/stores/theme'
import Button from './Button.vue'

const themeStore = useThemeStore()

const toggleMode = () => {
  const currentMode = themeStore.mode
  
  if (currentMode === 'light') {
    themeStore.setMode('dark')
  } else if (currentMode === 'dark') {
    themeStore.setMode('system')
  } else {
    themeStore.setMode('light')
  }
}

const modeIcon = computed(() => {
  switch (themeStore.mode) {
    case 'light':
      return '☀️'
    case 'dark':
      return '🌙'
    case 'system':
    default:
      return '💻'
  }
})

const modeLabel = computed(() => {
  switch (themeStore.mode) {
    case 'light':
      return 'Light mode'
    case 'dark':
      return 'Dark mode'
    case 'system':
    default:
      return 'System theme'
  }
})
</script>

<template>
  <Button
    variant="ghost"
    size="sm"
    @click="toggleMode"
    :title="modeLabel"
    class="h-8 w-8 px-0"
  >
    <span class="text-sm">{{ modeIcon }}</span>
    <span class="sr-only">Toggle theme mode</span>
  </Button>
</template>