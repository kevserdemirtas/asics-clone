<script setup lang="ts">
import { ref } from 'vue'
import { useCart } from '~/composables/useCart'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseDivider from '~/components/atoms/BaseDivider.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseTag from '~/components/atoms/BaseTag.vue'

const props = withDefaults(
  defineProps<{
    ctaLabel?: string
    showCoupon?: boolean
    loading?: boolean
  }>(),
  {
    ctaLabel: 'Siparişi Tamamla',
    showCoupon: true,
    loading: false,
  },
)

const emit = defineEmits<{
  (e: 'submit'): void
}>()

const cart = useCart()
const couponInput = ref('')

function handleApplyCoupon(): void {
  const ok = cart.applyCouponCode(couponInput.value)
  if (ok) couponInput.value = ''
}
</script>

<template>
  <aside class="checkout-summary" aria-label="Sipariş özeti">
    <h2 class="checkout-summary__title">Sipariş Özeti</h2>

    <div class="checkout-summary__rows">
      <div class="checkout-summary__row">
        <span>Ürün Ara Toplamı ({{ cart.totalCount.value }})</span>
        <BasePrice :amount="cart.subtotal.value" size="sm" tone="default" />
      </div>

      <div v-if="cart.productSavings.value > 0" class="checkout-summary__row checkout-summary__row--saving">
        <span>Ürün İndirimi</span>
        <span>-<BasePrice :amount="cart.productSavings.value" size="sm" tone="sale" /></span>
      </div>

      <div v-if="cart.discountAmount.value > 0" class="checkout-summary__row checkout-summary__row--saving">
        <span>Kupon İndirimi ({{ cart.couponCode.value }})</span>
        <span>-<BasePrice :amount="cart.discountAmount.value" size="sm" tone="sale" /></span>
      </div>

      <div class="checkout-summary__row">
        <span>Kargo</span>
        <span v-if="cart.shippingCost.value === 0" class="checkout-summary__free">Ücretsiz</span>
        <BasePrice v-else :amount="cart.shippingCost.value" size="sm" tone="default" />
      </div>
    </div>

    <div v-if="props.showCoupon" class="checkout-summary__coupon">
      <div v-if="cart.couponCode.value" class="checkout-summary__applied">
        <BaseTag variant="primary" removable remove-label="Kuponu kaldır" @remove="cart.clearCoupon()">
          Kupon: {{ cart.couponCode.value }}
        </BaseTag>
      </div>
      <form v-else class="checkout-summary__coupon-form" @submit.prevent="handleApplyCoupon">
        <BaseInput
          v-model="couponInput"
          size="sm"
          placeholder="Kupon kodu (örn. KIS30)"
          aria-label="Kupon kodu"
        />
        <BaseButton type="submit" variant="outline" size="sm">Uygula</BaseButton>
      </form>
    </div>

    <BaseDivider spacing="sm" />

    <div class="checkout-summary__total">
      <span>Genel Toplam</span>
      <BasePrice :amount="cart.totalAmount.value" size="xl" tone="primary" />
    </div>

    <BaseButton
      variant="primary"
      size="lg"
      block
      :loading="props.loading"
      :disabled="cart.isEmpty.value"
      @click="emit('submit')"
    >
      {{ props.ctaLabel }}
      <BaseIcon name="arrow-right" :size="18" />
    </BaseButton>

    <p class="checkout-summary__note">
      <BaseIcon name="shield" :size="14" color="var(--color-success)" />
      256-bit SSL ile korunan güvenli ödeme
    </p>
  </aside>
</template>

<style scoped>
.checkout-summary {
  padding: var(--space-5);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.checkout-summary__title {
  margin: 0;
  font-size: var(--text-base);
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--color-primary);
}

.checkout-summary__rows {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.checkout-summary__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.checkout-summary__row--saving {
  color: var(--color-sale);
  font-weight: 600;
}

.checkout-summary__free {
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--color-success);
  text-transform: uppercase;
}

.checkout-summary__coupon-form {
  display: flex;
  gap: var(--space-2);
}

.checkout-summary__total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: var(--text-base);
  font-weight: 800;
  color: var(--color-text);
}

.checkout-summary__note {
  margin: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}
</style>
