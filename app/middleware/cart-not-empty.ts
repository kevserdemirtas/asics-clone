import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'

export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return

  const cartStore = useCartStore()
  cartStore.hydrateFromStorage()

  if (cartStore.isEmpty) {
    const uiStore = useUiStore()
    uiStore.addToast({
      type: 'warning',
      message: 'Ödeme adımına geçebilmek için sepetinizde en az bir ürün olmalıdır.',
      duration: 3500,
    })
    return navigateTo('/sepet')
  }
})
