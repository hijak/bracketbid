<script setup lang="ts">
import { ref } from 'vue'
import { useThemeStore, type ThemeMode, type ColorTheme } from '@/stores/theme'
import Button from './Button.vue'
import Card from './Card.vue'

const themeStore = useThemeStore()
const isOpen = ref(false)

const toggleCustomizer = () => {
  isOpen.value = !isOpen.value
}

const setMode = (mode: ThemeMode) => {
  themeStore.setMode(mode)
}

const setColorTheme = (theme: ColorTheme) => {
  themeStore.setColorTheme(theme)
}

const getModeIcon = (mode: ThemeMode) => {
  switch (mode) {
    case 'light': return '☀️'
    case 'dark': return '🌙'
    case 'system': return '💻'
  }
}

const getModeLabel = (mode: ThemeMode) => {
  switch (mode) {
    case 'light': return 'Light'
    case 'dark': return 'Dark'
    case 'system': return 'System'
  }
}
</script>

<template>
  <!-- Theme Toggle Button -->
  <div class="relative">
    <Button
      variant="ghost"
      size="sm"
      @click="toggleCustomizer"
      class="h-8 w-8 px-0"
      :title="'Customize theme'"
    >
      <span class="text-sm">🎨</span>
      <span class="sr-only">Customize theme</span>
    </Button>

    <!-- Theme Customizer Panel -->
    <div 
      v-if="isOpen" 
      class="absolute right-0 top-10 z-50 w-80"
      @click.stop
    >
      <Card class="p-4 shadow-lg border">
        <div class="space-y-4">
          <!-- Header -->
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-medium">Theme Customizer</h3>
            <Button
              variant="ghost"
              size="sm"
              @click="toggleCustomizer"
              class="h-6 w-6 px-0"
            >
              ✕
            </Button>
          </div>

          <!-- Mode Selection -->
          <div class="space-y-3">
            <h4 class="text-xs font-medium text-muted-foreground uppercase tracking-wide">Mode</h4>
            <div class="grid grid-cols-3 gap-2">
              <Button
                v-for="mode in ['light', 'dark', 'system'] as ThemeMode[]"
                :key="mode"
                :variant="themeStore.mode === mode ? 'default' : 'outline'"
                size="sm"
                @click="setMode(mode)"
                class="flex flex-col items-center gap-1 h-auto py-2"
              >
                <span class="text-base">{{ getModeIcon(mode) }}</span>
                <span class="text-xs">{{ getModeLabel(mode) }}</span>
              </Button>
            </div>
          </div>

          <!-- Color Theme Selection -->
          <div class="space-y-3">
            <h4 class="text-xs font-medium text-muted-foreground uppercase tracking-wide">Color</h4>
            <div class="grid grid-cols-6 gap-2">
              <button
                v-for="theme in themeStore.themes"
                :key="theme.id"
                @click="setColorTheme(theme.id as ColorTheme)"
                :class="[
                  'w-8 h-8 rounded-md border-2 transition-all hover:scale-110',
                  themeStore.colorTheme === theme.id 
                    ? 'border-primary ring-2 ring-ring ring-offset-2' 
                    : 'border-border'
                ]"
                :style="{ backgroundColor: theme.color }"
                :title="theme.name"
              >
                <span v-if="themeStore.colorTheme === theme.id" class="text-white text-xs">✓</span>
              </button>
            </div>
            <div class="text-xs text-muted-foreground text-center">
              {{ themeStore.themes.find(t => t.id === themeStore.colorTheme)?.name }} Theme
            </div>
          </div>

          <!-- Preview -->
          <div class="space-y-3">
            <h4 class="text-xs font-medium text-muted-foreground uppercase tracking-wide">Preview</h4>
            <div class="space-y-2">
              <div class="flex gap-2">
                <div class="h-4 flex-1 bg-primary rounded-sm"></div>
                <div class="h-4 flex-1 bg-secondary rounded-sm"></div>
                <div class="h-4 flex-1 bg-muted rounded-sm"></div>
              </div>
              <div class="flex gap-2">
                <div class="h-2 flex-1 bg-accent rounded-sm"></div>
                <div class="h-2 flex-1 bg-card rounded-sm border"></div>
                <div class="h-2 flex-1 bg-background rounded-sm border"></div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="pt-2 border-t">
            <p class="text-xs text-muted-foreground">
              Settings are saved automatically
            </p>
          </div>
        </div>
      </Card>
    </div>
  </div>

  <!-- Backdrop -->
  <div 
    v-if="isOpen" 
    class="fixed inset-0 z-40"
    @click="toggleCustomizer"
  ></div>
</template>