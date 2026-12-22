import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { User, UserPreferences } from '~~/types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isReady = ref(false)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => user.value !== null)
  const userId = computed(() => user.value?.uid ?? null)
  const displayName = computed(() => user.value?.displayName ?? '')
  const userInitials = computed(() => {
    const raw = user.value?.displayName?.trim() ?? ''
    if (!raw) return 'U'
    const parts = raw.split(/\s+/).filter(Boolean)
    const first = parts[0]?.[0] ?? ''
    const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
    return `${first}${last}`.toLocaleUpperCase('tr-TR')
  })

  function setUser(nextUser: User | null): void {
    user.value = nextUser
  }

  function setReady(ready: boolean): void {
    isReady.value = ready
  }

  function setLoading(value: boolean): void {
    loading.value = value
  }

  function setError(message: string | null): void {
    error.value = message
  }

  function clearError(): void {
    error.value = null
  }

  function clearAuth(): void {
    user.value = null
    error.value = null
    loading.value = false
  }

  function updatePreferences(partial: Partial<UserPreferences>): void {
    if (!user.value) return
    user.value = {
      ...user.value,
      preferences: {
        ...user.value.preferences,
        ...partial,
      },
      updatedAt: new Date().toISOString(),
    }
  }

  return {
    user,
    isReady,
    loading,
    error,
    isAuthenticated,
    userId,
    displayName,
    userInitials,
    setUser,
    setReady,
    setLoading,
    setError,
    clearError,
    clearAuth,
    updatePreferences,
  }
})
