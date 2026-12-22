<script setup lang="ts">
import { computed } from 'vue'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'

const props = withDefaults(
  defineProps<{
    price: number
    originalPrice?: number | null
    discountPercent?: number
    currency?: 'TRY' | 'USD' | 'EUR'
    size?: 'sm' | 'md' | 'lg' | 'xl'
    showBadge?: boolean
  }>(),
  {
    originalPrice: null,
    discountPercent: 0,
    currency: 'TRY',
    size: 'md',
    showBadge: true,
  },
)

const computedDiscount = computed(() => {
  if (props.discountPercent > 0) return props.discountPercent
  if (props.originalPrice && props.originalPrice > props.price) {
    return Math.round(((props.originalPrice - props.price) / props.originalPrice) * 100)
  }
  return 0
})

const hasDiscount = computed(() => {
  return Boolean(props.originalPrice && props.originalPrice > props.price) && computedDiscount.value > 0
})

const originalSize = computed<'sm' | 'md' | 'lg'>(() => {
  if (props.size === 'xl') return 'md'
  if (props.size === 'lg') return 'sm'
  return 'sm'
})
</script>

<template>
  <div class="product-price" :class="`product-price--${props.size}`">
    <BasePrice
      :amount="props.price"
      :currency="props.currency"
      :size="props.size"
      :tone="hasDiscount ? 'sale' : 'primary'"
    />
    <BasePrice
      v-if="hasDiscount && props.originalPrice !== null"
      :amount="props.originalPrice"
      :currency="props.currency"
      :size="originalSize"
      tone="muted"
      strikethrough
    />
    <BaseBadge v-if="hasDiscount && props.showBadge" variant="sale" size="sm">
      -%{{ computedDiscount }}
    </BaseBadge>
  </div>
</template>

<style scoped>
.product-price {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
