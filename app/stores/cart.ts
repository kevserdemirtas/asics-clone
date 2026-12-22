import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { CartItem } from '~~/types'

const CART_STORAGE_KEY = 'asics_clone_cart_v1'
const FREE_SHIPPING_THRESHOLD = 2500
const STANDARD_SHIPPING_COST = 79

function isCartItemArray(value: unknown): value is CartItem[] {
  if (!Array.isArray(value)) return false
  return value.every((entry) => {
    if (typeof entry !== 'object' || entry === null) return false
    const record = entry as Record<string, unknown>
    return (
      typeof record.id === 'string' &&
      typeof record.productId === 'string' &&
      typeof record.name === 'string' &&
      typeof record.price === 'number' &&
      typeof record.quantity === 'number' &&
      typeof record.size === 'string' &&
      typeof record.color === 'string'
    )
  })
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const couponCode = ref<string | null>(null)
  const discountAmount = ref(0)
  const isHydrated = ref(false)
  const syncing = ref(false)

  const totalCount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0),
  )

  const isEmpty = computed(() => items.value.length === 0)

  const subtotal = computed(() =>
    items.value.reduce((sum, item) => sum + item.price * item.quantity, 0),
  )

  const originalSubtotal = computed(() =>
    items.value.reduce(
      (sum, item) => sum + (item.originalPrice ?? item.price) * item.quantity,
      0,
    ),
  )

  const productSavings = computed(() =>
    Math.max(0, originalSubtotal.value - subtotal.value),
  )

  const shippingCost = computed(() => {
    if (isEmpty.value) return 0
    return subtotal.value >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST
  })

  const remainingForFreeShipping = computed(() =>
    Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal.value),
  )

  const totalAmount = computed(() =>
    Math.max(0, subtotal.value - discountAmount.value + shippingCost.value),
  )

  function persistToStorage(): void {
    if (!import.meta.client) return
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items.value))
    } catch {
      // Storage quota or privacy mode fallback
    }
  }

  function hydrateFromStorage(): void {
    if (!import.meta.client || isHydrated.value) return
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY)
      if (raw) {
        const parsed: unknown = JSON.parse(raw)
        if (isCartItemArray(parsed)) {
          items.value = parsed
        }
      }
    } catch {
      items.value = []
    } finally {
      isHydrated.value = true
    }
  }

  function setItems(nextItems: CartItem[]): void {
    items.value = [...nextItems]
    persistToStorage()
  }

  function setSyncing(value: boolean): void {
    syncing.value = value
  }

  function addItem(newItem: CartItem): void {
    const existingIndex = items.value.findIndex(
      (item) =>
        item.productId === newItem.productId &&
        item.size === newItem.size &&
        item.color === newItem.color,
    )

    if (existingIndex !== -1) {
      const existing = items.value[existingIndex]
      if (!existing) return
      const nextQty = Math.min(existing.maxStock, existing.quantity + newItem.quantity)
      items.value[existingIndex] = { ...existing, quantity: nextQty }
    } else {
      const clampedQty = Math.min(newItem.maxStock, Math.max(1, newItem.quantity))
      items.value.push({ ...newItem, quantity: clampedQty })
    }
    persistToStorage()
  }

  function updateQuantity(itemId: string, quantity: number): void {
    const idx = items.value.findIndex((item) => item.id === itemId)
    if (idx === -1) return
    const target = items.value[idx]
    if (!target) return

    if (quantity <= 0) {
      items.value.splice(idx, 1)
    } else {
      const clamped = Math.min(target.maxStock, Math.max(1, Math.floor(quantity)))
      items.value[idx] = { ...target, quantity: clamped }
    }
    persistToStorage()
  }

  function removeItem(itemId: string): void {
    items.value = items.value.filter((item) => item.id !== itemId)
    if (items.value.length === 0) {
      couponCode.value = null
      discountAmount.value = 0
    }
    persistToStorage()
  }

  function mergeItems(remoteItems: CartItem[]): void {
    const merged = [...remoteItems]
    for (const localItem of items.value) {
      const existingIndex = merged.findIndex(
        (item) =>
          item.productId === localItem.productId &&
          item.size === localItem.size &&
          item.color === localItem.color,
      )
      if (existingIndex !== -1) {
        const existing = merged[existingIndex]
        if (existing) {
          merged[existingIndex] = {
            ...existing,
            quantity: Math.min(existing.maxStock, existing.quantity + localItem.quantity),
          }
        }
      } else {
        merged.push(localItem)
      }
    }
    items.value = merged
    persistToStorage()
  }

  function applyCoupon(code: string, discount: number): void {
    couponCode.value = code.trim().toUpperCase()
    discountAmount.value = Math.max(0, discount)
  }

  function clearCoupon(): void {
    couponCode.value = null
    discountAmount.value = 0
  }

  function clearCart(): void {
    items.value = []
    couponCode.value = null
    discountAmount.value = 0
    persistToStorage()
  }

  return {
    items,
    couponCode,
    discountAmount,
    isHydrated,
    syncing,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    totalCount,
    isEmpty,
    subtotal,
    originalSubtotal,
    productSavings,
    shippingCost,
    remainingForFreeShipping,
    totalAmount,
    hydrateFromStorage,
    persistToStorage,
    setItems,
    setSyncing,
    addItem,
    updateQuantity,
    removeItem,
    mergeItems,
    applyCoupon,
    clearCoupon,
    clearCart,
  }
})
