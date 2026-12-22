<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useCart } from '~/composables/useCart'
import { useUiStore } from '~/stores/ui'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseDivider from '~/components/atoms/BaseDivider.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import AlertBanner from '~/components/molecules/AlertBanner.vue'
import CartItem from '~/components/molecules/CartItem.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'

const uiStore = useUiStore()
const cart = useCart()
const { isCartDrawerOpen } = storeToRefs(uiStore)

const freeShippingProgress = computed(() => {
  const ratio = cart.subtotal.value / cart.freeShippingThreshold
  return Math.min(100, Math.round(ratio * 100))
})

function close(): void {
  uiStore.closeCartDrawer()
}

function goToCart(): void {
  close()
  navigateTo('/sepet')
}

function goToCheckout(): void {
  close()
  navigateTo('/odeme')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="cart-drawer">
      <div
        v-if="isCartDrawerOpen"
        class="cart-drawer__backdrop"
        role="presentation"
        @click.self="close"
      >
        <aside class="cart-drawer__panel" role="dialog" aria-modal="true" aria-label="Sepetim">
          <div class="cart-drawer__header">
            <h2 class="cart-drawer__title">
              <BaseIcon name="cart" :size="20" />
              Sepetim ({{ cart.totalCount.value }})
            </h2>
            <BaseButton variant="ghost" size="sm" icon-only aria-label="Sepeti kapat" @click="close">
              <BaseIcon name="x" :size="22" />
            </BaseButton>
          </div>

          <!-- Free Shipping Bar -->
          <div v-if="!cart.isEmpty.value" class="cart-drawer__shipping">
            <p v-if="cart.remainingForFreeShipping.value > 0" class="cart-drawer__shipping-text">
              Ücretsiz kargo için
              <BasePrice :amount="cart.remainingForFreeShipping.value" size="sm" tone="primary" />
              daha ekleyin.
            </p>
            <AlertBanner
              v-else
              variant="success"
              message="Tebrikler! Ücretsiz kargo kazandınız."
            />
            <div class="cart-drawer__progress">
              <div class="cart-drawer__progress-bar" :style="{ width: `${freeShippingProgress}%` }" />
            </div>
          </div>

          <!-- Items -->
          <div class="cart-drawer__body">
            <EmptyState
              v-if="cart.isEmpty.value"
              icon="cart"
              title="Sepetiniz boş"
              description="Koşu ve spor koleksiyonumuzu inceleyerek favori ürünlerinizi sepete ekleyebilirsiniz."
              action-text="Alışverişe Başla"
              @action="() => { close(); navigateTo('/urunler') }"
            />

            <div v-else class="cart-drawer__items">
              <CartItem
                v-for="item in cart.items.value"
                :key="item.id"
                :item="item"
                compact
                @update-quantity="cart.updateQuantity"
                @remove="cart.removeFromCart"
              />
            </div>
          </div>

          <!-- Summary Footer -->
          <div v-if="!cart.isEmpty.value" class="cart-drawer__footer">
            <div class="cart-drawer__row">
              <span>Ara Toplam</span>
              <BasePrice :amount="cart.subtotal.value" size="md" tone="default" />
            </div>
            <div class="cart-drawer__row">
              <span>Kargo</span>
              <span v-if="cart.shippingCost.value === 0" class="cart-drawer__free">Ücretsiz</span>
              <BasePrice v-else :amount="cart.shippingCost.value" size="sm" tone="muted" />
            </div>
            <BaseDivider spacing="sm" />
            <div class="cart-drawer__row cart-drawer__row--total">
              <span>Toplam</span>
              <BasePrice :amount="cart.totalAmount.value" size="lg" tone="primary" />
            </div>

            <div class="cart-drawer__actions">
              <BaseButton variant="primary" size="md" block @click="goToCheckout">
                Ödemeye Geç
              </BaseButton>
              <BaseButton variant="outline" size="md" block @click="goToCart">
                Sepeti Görüntüle
              </BaseButton>
            </div>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cart-drawer__backdrop {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background-color: rgba(11, 22, 51, 0.55);
  display: flex;
  justify-content: flex-end;
}

.cart-drawer__panel {
  width: min(440px, 94vw);
  height: 100%;
  background-color: var(--color-white);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-lg);
}

.cart-drawer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) var(--space-5);
  border-bottom: 1px solid var(--color-border);
}

.cart-drawer__title {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: var(--text-base);
  font-weight: 800;
  color: var(--color-primary);
  text-transform: uppercase;
}

.cart-drawer__shipping {
  padding: var(--space-3) var(--space-5);
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.cart-drawer__shipping-text {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.cart-drawer__progress {
  width: 100%;
  height: 6px;
  background-color: var(--color-border);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.cart-drawer__progress-bar {
  height: 100%;
  background-color: var(--color-accent);
  border-radius: var(--radius-full);
  transition: width 0.3s ease;
}

.cart-drawer__body {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-4) var(--space-5);
}

.cart-drawer__items {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.cart-drawer__footer {
  padding: var(--space-4) var(--space-5);
  border-top: 1px solid var(--color-border);
  background-color: var(--color-surface);
}

.cart-drawer__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  margin-bottom: 6px;
}

.cart-drawer__row--total {
  font-weight: 800;
  color: var(--color-text);
  margin-bottom: var(--space-4);
}

.cart-drawer__free {
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--color-success);
  text-transform: uppercase;
}

.cart-drawer__actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.cart-drawer-enter-active,
.cart-drawer-leave-active {
  transition: opacity 0.2s ease;
}

.cart-drawer-enter-active .cart-drawer__panel,
.cart-drawer-leave-active .cart-drawer__panel {
  transition: transform 0.25s cubic-bezier(0.2, 0, 0, 1);
}

.cart-drawer-enter-from,
.cart-drawer-leave-to {
  opacity: 0;
}

.cart-drawer-enter-from .cart-drawer__panel,
.cart-drawer-leave-to .cart-drawer__panel {
  transform: translateX(100%);
}
</style>
