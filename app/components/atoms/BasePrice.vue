<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    amount: number
    currency?: 'TRY' | 'USD' | 'EUR'
    size?: 'sm' | 'md' | 'lg' | 'xl'
    strikethrough?: boolean
    tone?: 'default' | 'primary' | 'sale' | 'muted'
  }>(),
  {
    currency: 'TRY',
    size: 'md',
    strikethrough: false,
    tone: 'default',
  },
)

const formattedPrice = computed(() => {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: props.currency,
    minimumFractionDigits: props.amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(props.amount)
})
</script>

<template>
  <span
    class="base-price"
    :class="[
      `base-price--${props.size}`,
      `base-price--${props.tone}`,
      { 'base-price--strike': props.strikethrough },
    ]"
  >
    {{ formattedPrice }}
  </span>
</template>

<style scoped>
.base-price {
  display: inline-block;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  line-height: 1.2;
  white-space: nowrap;
}

.base-price--sm {
  font-size: var(--text-xs);
}

.base-price--md {
  font-size: var(--text-sm);
}

.base-price--lg {
  font-size: var(--text-lg);
}

.base-price--xl {
  font-size: var(--text-2xl);
}

.base-price--default {
  color: var(--color-text);
}

.base-price--primary {
  color: var(--color-primary);
}

.base-price--sale {
  color: var(--color-sale);
}

.base-price--muted {
  color: var(--color-text-muted);
  font-weight: 500;
}

.base-price--strike {
  text-decoration: line-through;
}
</style>
