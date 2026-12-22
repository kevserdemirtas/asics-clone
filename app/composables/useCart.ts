import { doc, getDoc, setDoc } from 'firebase/firestore'
import { storeToRefs } from 'pinia'
import type { CartItem, Product } from '~~/types'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { getFirebaseErrorMessage } from '~/utils/firebaseErrors'

function isRemoteCartItems(value: unknown): value is CartItem[] {
  if (!Array.isArray(value)) return false
  return value.every((entry) => typeof entry === 'object' && entry !== null && 'productId' in entry)
}

export function useCart() {
  const nuxtApp = useNuxtApp()
  const cartStore = useCartStore()
  const authStore = useAuthStore()
  const uiStore = useUiStore()
  const toast = useToast()

  const {
    items,
    couponCode,
    discountAmount,
    isHydrated,
    syncing,
    totalCount,
    isEmpty,
    subtotal,
    originalSubtotal,
    productSavings,
    shippingCost,
    remainingForFreeShipping,
    totalAmount,
  } = storeToRefs(cartStore)

  async function syncToFirestore(): Promise<void> {
    if (!import.meta.client || !authStore.userId) return
    const db = nuxtApp.$firebase?.db
    if (!db) return

    cartStore.setSyncing(true)
    try {
      await setDoc(doc(db, 'carts', authStore.userId), {
        userId: authStore.userId,
        items: cartStore.items,
        updatedAt: new Date().toISOString(),
      })
    } catch (err) {
      console.error('[useCart] Firestore senkronizasyon hatası:', getFirebaseErrorMessage(err))
    } finally {
      cartStore.setSyncing(false)
    }
  }

  async function loadFromFirestore(mergeWithLocal = true): Promise<void> {
    if (!import.meta.client || !authStore.userId) return
    const db = nuxtApp.$firebase?.db
    if (!db) return

    cartStore.setSyncing(true)
    try {
      const snapshot = await getDoc(doc(db, 'carts', authStore.userId))
      if (!snapshot.exists()) {
        if (cartStore.items.length > 0) {
          await syncToFirestore()
        }
        return
      }
      const data = snapshot.data() as { items?: unknown }
      if (isRemoteCartItems(data.items)) {
        if (mergeWithLocal) {
          cartStore.mergeItems(data.items)
          await syncToFirestore()
        } else {
          cartStore.setItems(data.items)
        }
      }
    } catch (err) {
      console.error('[useCart] Firestore okuma hatası:', getFirebaseErrorMessage(err))
    } finally {
      cartStore.setSyncing(false)
    }
  }

  function initCart(): void {
    cartStore.hydrateFromStorage()
  }

  async function addToCart(
    product: Product,
    options: { size: string; color?: string; colorHex?: string; quantity?: number; openDrawer?: boolean },
  ): Promise<void> {
    const selectedColor =
      product.colors.find((c) => c.name === options.color) ?? product.colors[0]
    const colorName = options.color ?? selectedColor?.name ?? 'Standart'
    const colorHex = options.colorHex ?? selectedColor?.hex ?? '#001E62'
    const quantity = options.quantity ?? 1

    const item: CartItem = {
      id: `${product.id}-${options.size}-${colorName}`,
      productId: product.id,
      slug: product.slug,
      name: product.name,
      brandName: product.brandName,
      thumbnail: selectedColor?.images[0] ?? product.thumbnail,
      price: product.price,
      originalPrice: product.originalPrice,
      currency: product.currency,
      size: options.size,
      color: colorName,
      colorHex,
      quantity,
      maxStock: Math.max(1, product.stock),
      addedAt: new Date().toISOString(),
    }

    cartStore.addItem(item)
    toast.success(`${product.name} sepete eklendi.`)

    if (options.openDrawer) {
      uiStore.openCartDrawer()
    }

    await syncToFirestore()
  }

  async function updateQuantity(itemId: string, quantity: number): Promise<void> {
    cartStore.updateQuantity(itemId, quantity)
    await syncToFirestore()
  }

  async function removeFromCart(itemId: string): Promise<void> {
    cartStore.removeItem(itemId)
    toast.info('Ürün sepetten çıkarıldı.')
    await syncToFirestore()
  }

  async function clearCart(): Promise<void> {
    cartStore.clearCart()
    await syncToFirestore()
  }

  function applyCouponCode(code: string): boolean {
    const normalized = code.trim().toUpperCase()
    if (!normalized) {
      toast.warning('Lütfen bir kupon kodu girin.')
      return false
    }

    if (normalized === 'KIS30') {
      const discount = Math.round(cartStore.subtotal * 0.3)
      cartStore.applyCoupon(normalized, discount)
      toast.success('KIS30 kuponu uygulandı (%30 indirim).')
      return true
    }

    if (normalized === 'MARATON500') {
      if (cartStore.subtotal < 5000) {
        toast.warning('MARATON500 kuponu için sepet tutarı en az 5.000 TL olmalıdır.')
        return false
      }
      cartStore.applyCoupon(normalized, 500)
      toast.success('MARATON500 kuponu uygulandı (500 TL indirim).')
      return true
    }

    if (normalized === 'GIYIM20') {
      if (cartStore.subtotal < 2000) {
        toast.warning('GIYIM20 kuponu için sepet tutarı en az 2.000 TL olmalıdır.')
        return false
      }
      const discount = Math.round(cartStore.subtotal * 0.2)
      cartStore.applyCoupon(normalized, discount)
      toast.success('GIYIM20 kuponu uygulandı (%20 indirim).')
      return true
    }

    toast.error('Geçersiz veya süresi dolmuş kupon kodu.')
    return false
  }

  return {
    items,
    couponCode,
    discountAmount,
    isHydrated,
    syncing,
    freeShippingThreshold: cartStore.freeShippingThreshold,
    totalCount,
    isEmpty,
    subtotal,
    originalSubtotal,
    productSavings,
    shippingCost,
    remainingForFreeShipping,
    totalAmount,
    initCart,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCouponCode,
    clearCoupon: cartStore.clearCoupon,
    syncToFirestore,
    loadFromFirestore,
  }
}
