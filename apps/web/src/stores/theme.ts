import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ColorTheme = 'default' | 'blue' | 'green' | 'rose' | 'orange' | 'violet'

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>('system')
  const colorTheme = ref<ColorTheme>('default')
  
  const isDarkMode = computed(() => {
    if (mode.value === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return mode.value === 'dark'
  })

  const setMode = (newMode: ThemeMode) => {
    mode.value = newMode
    updateDOM()
    localStorage.setItem('theme-mode', newMode)
  }

  const setColorTheme = (newColorTheme: ColorTheme) => {
    colorTheme.value = newColorTheme
    updateDOM()
    localStorage.setItem('color-theme', newColorTheme)
  }

  const updateDOM = () => {
    const root = document.documentElement
    
    // Remove existing theme classes
    root.classList.remove('dark', 'theme-blue', 'theme-green', 'theme-rose', 'theme-orange', 'theme-violet')
    
    // Apply dark mode
    if (isDarkMode.value) {
      root.classList.add('dark')
    }
    
    // Apply color theme
    if (colorTheme.value !== 'default') {
      root.classList.add(`theme-${colorTheme.value}`)
    }
  }

  const initializeTheme = () => {
    // Get saved themes from localStorage or defaults
    const savedMode = localStorage.getItem('theme-mode') as ThemeMode || 'system'
    const savedColorTheme = localStorage.getItem('color-theme') as ColorTheme || 'default'
    
    mode.value = savedMode
    colorTheme.value = savedColorTheme
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      if (mode.value === 'system') {
        updateDOM()
      }
    }
    
    mediaQuery.addEventListener('change', handleChange)
    
    // Initial DOM update
    updateDOM()
    
    // Cleanup function
    return () => {
      mediaQuery.removeEventListener('change', handleChange)
    }
  }

  const themes = [
    { id: 'default', name: 'Default', color: '#09090b' },
    { id: 'blue', name: 'Blue', color: '#3b82f6' },
    { id: 'green', name: 'Green', color: '#22c55e' },
    { id: 'rose', name: 'Rose', color: '#f43f5e' },
    { id: 'orange', name: 'Orange', color: '#f97316' },
    { id: 'violet', name: 'Violet', color: '#8b5cf6' },
  ] as const

  // Watch for theme changes and update DOM
  watch([isDarkMode, colorTheme], updateDOM, { immediate: false })

  return {
    mode,
    colorTheme,
    isDarkMode,
    themes,
    setMode,
    setColorTheme,
    initializeTheme
  }
})