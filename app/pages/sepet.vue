<script setup lang="ts">
import { computed } from 'vue'
import { useCart } from '~/composables/useCart'

useSeoMeta({
  title: 'Sepetim — ASICS Clone',
  description: 'Alışveriş sepetinizdeki ürünleri düzenleyin, kupon kodu uygulayın ve güvenle ödeme adımına geçin.',
})

const cart = useCart()

const freeShippingProgress = computed(() =>
  Math.min(100, Math.round((cart.subtotal.value / cart.freeShippingThreshold) * 100)),
)

const breadcrumbItems = [
  { label: 'Ana Sayfa', to: '/' },
  { label: 'Sepetim' },
]

function goToCheckout(): void {
  navigateTo('/odeme')
}
</script>

<template>
  <div class="cart-page">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="cart-page__header">
      <div>
        <h1 class="cart-page__title">Sepetim</h1>
        <p class="cart-page__count">{{ cart.totalCount.value }} ürün sepetinizde</p>
      </div>
      <BaseButton
        v-if="!cart.isEmpty.value"
        variant="ghost"
        size="sm"
        @click="cart.clearCart()"
      >
        <BaseIcon name="trash" :size="15" />
        Sepeti Temizle
      </BaseButton>
    </header>

    <EmptyState
      v-if="cart.isEmpty.value"
      icon="cart"
      title="Sepetiniz şu anda boş"
      description="Koşu ayakkabıları, trail modelleri ve teknik spor giyim ürünlerini inceleyerek alışverişe başlayabilirsiniz."
      action-text="Alışverişe Başla"
      @action="navigateTo('/urunler')"
    />

    <div v-else class="cart-page__grid">
      <div class="cart-page__items-col">
        <!-- Free Shipping Banner -->
        <div class="cart-page__shipping-card">
          <AlertBanner
            v-if="cart.remainingForFreeShipping.value === 0"
            variant="success"
            message="Tebrikler! Siparişiniz ücretsiz hızlı kargo kampanyasına hak kazandı."
          />
          <template v-else>
            <p class="cart-page__shipping-text">
              <BaseIcon name="truck" :size="16" color="var(--color-primary)" />
              Ücretsiz kargo için sepetinize
              <BasePrice :amount="cart.remainingForFreeShipping.value" size="sm" tone="primary" />
              değerinde ürün daha ekleyin.
            </p>
            <div class="cart-page__progress">
              <div class="cart-page__progress-bar" :style="{ width: `${freeShippingProgress}%` }" />
            </div>
          </template>
        </div>

        <div class="cart-page__list">
          <CartItem
            v-for="item in cart.items.value"
            :key="item.id"
            :item="item"
            @update-quantity="cart.updateQuantity"
            @remove="cart.removeFromCart"
          />
        </div>

        <NuxtLink to="/urunler" class="cart-page__continue">
          <BaseIcon name="arrow-left" :size="16" />
          Alışverişe devam et
        </NuxtLink>
      </div>

      <div class="cart-page__summary-col">
        <CheckoutSummary cta-label="Ödemeye Geç" @submit="goToCheckout" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.cart-page {
  max-width: 1360px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.cart-page__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-3);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.cart-page__title {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: 900;
  text-transform: uppercase;
  color: var(--color-primary);
}

.cart-page__count {
  margin: 4px 0 0;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.cart-page__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
  align-items: start;
}

.cart-page__items-col {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.cart-page__shipping-card {
  padding: var(--space-4);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.cart-page__shipping-text {
  margin: 0;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.cart-page__progress {
  width: 100%;
  height: 7px;
  border-radius: var(--radius-full);
  background-color: var(--color-border);
  overflow: hidden;
}

.cart-page__progress-bar {
  height: 100%;
  background-color: var(--color-accent);
  transition: width 0.3s ease;
}

.cart-page__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.cart-page__continue {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--color-primary);
  text-decoration: none;
  margin-top: var(--space-2);
}

.cart-page__continue:hover {
  text-decoration: underline;
}

@media (min-width: 1024px) {
  .cart-page {
    padding: var(--space-6) var(--space-6) var(--space-12);
  }
  .cart-page__grid {
    grid-template-columns: 1.6fr 0.9fr;
  }
  .cart-page__summary-col {
    position: sticky;
    top: 112px;
  }
}
</style>
