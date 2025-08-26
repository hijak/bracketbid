<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import Input from '@/components/ui/Input.vue'
import Label from '@/components/ui/Label.vue'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import ThemeCustomizer from '@/components/ui/ThemeCustomizer.vue'

const router = useRouter()
const authStore = useAuthStore()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')

const handleSubmit = async () => {
  try {
    error.value = ''
    
    if (password.value !== confirmPassword.value) {
      error.value = 'Passwords do not match'
      return
    }
    
    if (password.value.length < 8) {
      error.value = 'Password must be at least 8 characters long'
      return
    }
    
    await authStore.register(email.value, password.value, name.value)
    router.push('/dashboard')
  } catch (err) {
    error.value = 'Failed to create account. Please try again.'
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-background py-12 px-4 sm:px-6 lg:px-8 relative">
    <!-- Theme Controls -->
    <div class="absolute top-4 right-4 flex gap-2">
      <ThemeToggle />
      <ThemeCustomizer />
    </div>
    
    <div class="w-full max-w-md space-y-6">
      <!-- Header -->
      <div class="text-center">
        <h1 class="text-2xl font-bold tracking-tight text-foreground">Create your account</h1>
        <p class="mt-2 text-sm text-muted-foreground">
          Already have an account?
          <router-link to="/login" class="font-medium text-foreground hover:text-muted-foreground underline underline-offset-4">
            Sign in
          </router-link>
        </p>
      </div>

      <!-- Registration Card -->
      <Card class="p-6">
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- Full Name Field -->
          <div class="space-y-2">
            <Label for="name">Full Name</Label>
            <Input
              id="name"
              v-model="name"
              type="text"
              placeholder="Enter your full name"
              autocomplete="name"
              required
            />
          </div>

          <!-- Email Field -->
          <div class="space-y-2">
            <Label for="email">Email</Label>
            <Input
              id="email"
              v-model="email"
              type="email"
              placeholder="Enter your email"
              autocomplete="email"
              required
            />
          </div>

          <!-- Password Field -->
          <div class="space-y-2">
            <Label for="password">Password</Label>
            <Input
              id="password"
              v-model="password"
              type="password"
              placeholder="Create a password (min 8 characters)"
              autocomplete="new-password"
              required
            />
          </div>

          <!-- Confirm Password Field -->
          <div class="space-y-2">
            <Label for="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              v-model="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              autocomplete="new-password"
              required
            />
          </div>

          <!-- Error Message -->
          <div v-if="error" class="text-sm text-destructive bg-destructive/10 border border-destructive/20 rounded-lg p-3">
            {{ error }}
          </div>

          <!-- Submit Button -->
          <Button 
            type="submit" 
            :disabled="authStore.isLoading"
            class="w-full"
          >
            <span v-if="authStore.isLoading">Creating account...</span>
            <span v-else>Create account</span>
          </Button>

          <!-- Terms -->
          <p class="text-xs text-center text-muted-foreground">
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </p>
        </form>
      </Card>

      <!-- Footer -->
      <div class="text-center">
        <router-link to="/" class="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4">
          ← Back to home
        </router-link>
      </div>
    </div>
  </div>
</template>