import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginResponse } from '@/types/user'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const accessToken = ref<string | null>(null)

  const isLoggedIn = computed(() => !!user.value && !!accessToken.value)

  function initFromStorage() {
    const storedUser = localStorage.getItem('user')
    const storedToken = localStorage.getItem('accessToken')
    
    if (storedUser && storedToken) {
      try {
        user.value = JSON.parse(storedUser)
        accessToken.value = storedToken
      } catch (e) {
        console.error('Failed to parse stored user:', e)
        clearAuth()
      }
    }
  }

  function setAuth(authData: LoginResponse) {
    user.value = authData.user
    accessToken.value = authData.accessToken
    
    localStorage.setItem('user', JSON.stringify(authData.user))
    localStorage.setItem('accessToken', authData.accessToken)
  }

  function clearAuth() {
    user.value = null
    accessToken.value = null
    
    localStorage.removeItem('user')
    localStorage.removeItem('accessToken')
  }

  function logout() {
    clearAuth()
  }

  initFromStorage()

  return {
    user,
    accessToken,
    isLoggedIn,
    setAuth,
    clearAuth,
    logout,
  }
})
