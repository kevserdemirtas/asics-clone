import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Product } from '~~/types'

const FAVORITES_STORAGE_KEY = 'asics_clone_favorites_v1'

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

export const useFavoritesStore = defineStore('favorites', () => {
  const productIds = ref<string[]>([])
  const items = ref<Product[]>([])
  const isHydrated = ref(false)
  const syncing = ref(false)

  const count = computed(() => productIds.value.length)
  const isEmpty = computed(() => productIds.value.length === 0)

  function isFavorite(productId: string): boolean {
    return productIds.value.includes(productId)
  }

  function persistToStorage(): void {
    if (!import.meta.client) return
    try {
      window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(productIds.value))
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  function hydrateFromStorage(): void {
    if (!import.meta.client || isHydrated.value) return
    try {
      const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY)
      if (raw) {
        const parsed: unknown = JSON.parse(raw)
        if (isStringArray(parsed)) {
          productIds.value = Array.from(new Set(parsed))
        }
      }
    } catch {
      productIds.value = []
    } finally {
      isHydrated.value = true
    }
  }

  function addFavorite(productId: string, product?: Product): void {
    if (!productIds.value.includes(productId)) {
      productIds.value.push(productId)
    }
    if (product && !items.value.some((p) => p.id === product.id)) {
      items.value.push(product)
    }
    persistToStorage()
  }

  function removeFavorite(productId: string): void {
    productIds.value = productIds.value.filter((id) => id !== productId)
    items.value = items.value.filter((p) => p.id !== productId)
    persistToStorage()
  }

  function toggleFavorite(productId: string, product?: Product): boolean {
    if (isFavorite(productId)) {
      removeFavorite(productId)
      return false
    }
    addFavorite(productId, product)
    return true
  }

  function setProductIds(ids: string[]): void {
    productIds.value = Array.from(new Set(ids))
    items.value = items.value.filter((p) => productIds.value.includes(p.id))
    persistToStorage()
  }

  function setItems(products: Product[]): void {
    items.value = [...products]
  }

  function setSyncing(value: boolean): void {
    syncing.value = value
  }

  function clearFavorites(): void {
    productIds.value = []
    items.value = []
    persistToStorage()
  }

  return {
    productIds,
    items,
    isHydrated,
    syncing,
    count,
    isEmpty,
    isFavorite,
    hydrateFromStorage,
    persistToStorage,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    setProductIds,
    setItems,
    setSyncing,
    clearFavorites,
  }
})
