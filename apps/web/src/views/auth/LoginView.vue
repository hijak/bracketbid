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

const email = ref('demo@bracketbid.com')
const password = ref('password123')
const error = ref('')

const handleSubmit = async () => {
  try {
    error.value = ''
    await authStore.login(email.value, password.value)
    router.push('/dashboard')
  } catch (err) {
    error.value = 'Invalid email or password'
  }
}

const fillDemoCredentials = () => {
  email.value = 'demo@bracketbid.com'
  password.value = 'password123'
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
        <h1 class="text-2xl font-bold tracking-tight text-foreground">Sign in to BracketBid</h1>
        <p class="mt-2 text-sm text-muted-foreground">
          Don't have an account?
          <router-link to="/register" class="font-medium text-foreground hover:text-muted-foreground underline underline-offset-4">
            Sign up
          </router-link>
        </p>
      </div>

      <!-- Login Card -->
      <Card class="p-6">
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- Demo Credentials Banner -->
          <div class="bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-blue-900 dark:text-blue-100">Demo Account</p>
                <p class="text-xs text-blue-700 dark:text-blue-300">Use these credentials to test the app</p>
              </div>
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                @click="fillDemoCredentials"
              >
                Fill Demo
              </Button>
            </div>
            <div class="mt-2 text-xs text-blue-700 dark:text-blue-300">
              Email: demo@bracketbid.com<br>
              Password: password123
            </div>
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
              placeholder="Enter your password"
              autocomplete="current-password"
              required
            />
          </div>

          <!-- Error Message -->
          <div v-if="error" class="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-3">
            {{ error }}
          </div>

          <!-- Submit Button -->
          <Button 
            type="submit" 
            variant="primary" 
            :disabled="authStore.isLoading"
            class="w-full"
          >
            <span v-if="authStore.isLoading">Signing in...</span>
            <span v-else>Sign in</span>
          </Button>
        </form>

        <!-- Divider -->
        <div class="relative my-4">
          <div class="absolute inset-0 flex items-center">
            <div class="w-full border-t border-border"></div>
          </div>
          <div class="relative flex justify-center text-xs uppercase">
            <span class="bg-card px-2 text-muted-foreground">Or continue with</span>
          </div>
        </div>

        <!-- OAuth Buttons -->
        <div class="space-y-3">
          <Button 
            type="button" 
            variant="outline" 
            class="w-full flex items-center justify-center gap-3"
            @click="() => {}"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </Button>

          <Button 
            type="button" 
            variant="outline" 
            class="w-full flex items-center justify-center gap-3"
            @click="() => {}"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M23.5 12.2c0-1.2-.1-2.4-.3-3.6H12v6.8h6.5c-.3 1.4-1.1 2.6-2.4 3.4v2.8h3.9c2.3-2.1 3.5-5.2 3.5-8.4z"/>
              <path fill="currentColor" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-2.8c-1.1.7-2.5 1.1-4 1.1-3.1 0-5.7-2.1-6.6-4.9H1.5v3c2 4 6.1 6.5 10.5 6.5z"/>
              <path fill="currentColor" d="M5.4 14.4c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2v-3H1.5C.5 8.6 0 10.2 0 12s.5 3.4 1.5 4.9l3.9-2.5z"/>
              <path fill="currentColor" d="M12 4.8c1.7 0 3.3.6 4.5 1.8L20 3.1C17.9 1.2 15.2 0 12 0 7.6 0 3.5 2.5 1.5 6l3.9 2.5c.9-2.8 3.5-4.7 6.6-4.7z"/>
            </svg>
            Continue with Microsoft
          </Button>

          <Button 
            type="button" 
            variant="outline" 
            class="w-full flex items-center justify-center gap-3"
            @click="() => {}"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            Continue with Facebook
          </Button>
        </div>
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