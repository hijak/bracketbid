<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

interface Props {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false
})

const buttonClasses = computed(() => {
  return cn(
    // Base styles
    'inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
    // Variants
    {
      'bg-primary text-primary-foreground hover:bg-primary/90': props.variant === 'primary',
      'bg-secondary text-secondary-foreground hover:bg-secondary/80': props.variant === 'secondary',
      'border border-input bg-background hover:bg-accent hover:text-accent-foreground': props.variant === 'outline',
      'hover:bg-accent hover:text-accent-foreground': props.variant === 'ghost',
      'bg-destructive text-destructive-foreground hover:bg-destructive/90': props.variant === 'destructive'
    },
    // Sizes
    {
      'h-9 px-3 text-sm': props.size === 'sm',
      'h-10 px-4 py-2': props.size === 'md',
      'h-11 px-8 text-lg': props.size === 'lg'
    }
  )
})
</script>

<template>
  <button 
    :class="buttonClasses"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>