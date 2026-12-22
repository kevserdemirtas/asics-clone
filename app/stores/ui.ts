import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface ToastItem {
  id: string
  type: ToastType
  title?: string
  message: string
  duration: number
}

let toastSequence = 0

export const useUiStore = defineStore('ui', () => {
  const isCartDrawerOpen = ref(false)
  const isMobileMenuOpen = ref(false)
  const isSearchOpen = ref(false)
  const isFilterDrawerOpen = ref(false)
  const toasts = ref<ToastItem[]>([])

  const hasOpenOverlay = computed(
    () =>
      isCartDrawerOpen.value ||
      isMobileMenuOpen.value ||
      isSearchOpen.value ||
      isFilterDrawerOpen.value,
  )

  function closeAllOverlays(): void {
    isCartDrawerOpen.value = false
    isMobileMenuOpen.value = false
    isSearchOpen.value = false
    isFilterDrawerOpen.value = false
  }

  function openCartDrawer(): void {
    closeAllOverlays()
    isCartDrawerOpen.value = true
  }

  function closeCartDrawer(): void {
    isCartDrawerOpen.value = false
  }

  function toggleCartDrawer(): void {
    if (isCartDrawerOpen.value) {
      closeCartDrawer()
    } else {
      openCartDrawer()
    }
  }

  function openMobileMenu(): void {
    closeAllOverlays()
    isMobileMenuOpen.value = true
  }

  function closeMobileMenu(): void {
    isMobileMenuOpen.value = false
  }

  function openSearch(): void {
    closeAllOverlays()
    isSearchOpen.value = true
  }

  function closeSearch(): void {
    isSearchOpen.value = false
  }

  function openFilterDrawer(): void {
    closeAllOverlays()
    isFilterDrawerOpen.value = true
  }

  function closeFilterDrawer(): void {
    isFilterDrawerOpen.value = false
  }

  function addToast(input: {
    type: ToastType
    message: string
    title?: string
    duration?: number
  }): string {
    toastSequence += 1
    const id = `toast-${toastSequence}-${Date.now()}`
    const duration = input.duration ?? 3500
    toasts.value.push({
      id,
      type: input.type,
      title: input.title,
      message: input.message,
      duration,
    })
    return id
  }

  function removeToast(id: string): void {
    toasts.value = toasts.value.filter((item) => item.id !== id)
  }

  function clearToasts(): void {
    toasts.value = []
  }

  return {
    isCartDrawerOpen,
    isMobileMenuOpen,
    isSearchOpen,
    isFilterDrawerOpen,
    toasts,
    hasOpenOverlay,
    closeAllOverlays,
    openCartDrawer,
    closeCartDrawer,
    toggleCartDrawer,
    openMobileMenu,
    closeMobileMenu,
    openSearch,
    closeSearch,
    openFilterDrawer,
    closeFilterDrawer,
    addToast,
    removeToast,
    clearToasts,
  }
})
