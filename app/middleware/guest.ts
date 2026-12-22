import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return

  const authStore = useAuthStore()
  if (authStore.isAuthenticated) {
    const redirectParam = to.query.redirect
    const target =
      typeof redirectParam === 'string' && redirectParam.startsWith('/')
        ? redirectParam
        : '/hesabim'
    return navigateTo(target)
  }
})
