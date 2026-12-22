<script setup lang="ts">
import { computed } from 'vue'
import type { CartItem as CartItemModel } from '~~/types'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import BaseTag from '~/components/atoms/BaseTag.vue'

const props = withDefaults(
  defineProps<{
    item: CartItemModel
    compact?: boolean
  }>(),
  {
    compact: false,
  },
)

const emit = defineEmits<{
  (e: 'update-quantity', itemId: string, quantity: number): void
  (e: 'remove', itemId: string): void
}>()

const lineTotal = computed(() => props.item.price * props.item.quantity)
const lineOriginalTotal = computed(() =>
  props.item.originalPrice ? props.item.originalPrice * props.item.quantity : null,
)
const canDecrease = computed(() => props.item.quantity > 1)
const canIncrease = computed(() => props.item.quantity < props.item.maxStock)

function decrease(): void {
  if (!canDecrease.value) return
  emit('update-quantity', props.item.id, props.item.quantity - 1)
}

function increase(): void {
  if (!canIncrease.value) return
  emit('update-quantity', props.item.id, props.item.quantity + 1)
}
</script>

<template>
  <article class="cart-item" :class="{ 'cart-item--compact': props.compact }">
    <div class="cart-item__media">
      <BaseImage
        :src="props.item.thumbnail"
        :alt="props.item.name"
        aspect-ratio="square"
        rounded="sm"
      />
    </div>

    <div class="cart-item__body">
      <div class="cart-item__header">
        <div class="cart-item__title-wrap">
          <span class="cart-item__brand">{{ props.item.brandName }}</span>
          <h3 class="cart-item__title">{{ props.item.name }}</h3>
        </div>
        <BaseButton
          variant="ghost"
          size="sm"
          icon-only
          aria-label="Ürünü sepetten çıkar"
          class="cart-item__remove"
          @click="emit('remove', props.item.id)"
        >
          <BaseIcon name="trash" :size="16" color="var(--color-text-muted)" />
        </BaseButton>
      </div>

      <div class="cart-item__meta">
        <BaseTag variant="default">
          <span class="cart-item__swatch" :style="{ backgroundColor: props.item.colorHex }" />
          {{ props.item.color }}
        </BaseTag>
        <BaseTag variant="outline">Beden: {{ props.item.size }}</BaseTag>
      </div>

      <div class="cart-item__footer">
        <div class="cart-item__stepper" role="group" aria-label="Ürün adedi">
          <BaseButton
            variant="ghost"
            size="sm"
            icon-only
            :disabled="!canDecrease"
            aria-label="Adedi azalt"
            class="cart-item__step-btn"
            @click="decrease"
          >
            <BaseIcon name="minus" :size="14" />
          </BaseButton>
          <span class="cart-item__qty">{{ props.item.quantity }}</span>
          <BaseButton
            variant="ghost"
            size="sm"
            icon-only
            :disabled="!canIncrease"
            aria-label="Adedi artır"
            class="cart-item__step-btn"
            @click="increase"
          >
            <BaseIcon name="plus" :size="14" />
          </BaseButton>
        </div>

        <div class="cart-item__prices">
          <BasePrice
            v-if="lineOriginalTotal && lineOriginalTotal > lineTotal"
            :amount="lineOriginalTotal"
            :currency="props.item.currency"
            size="sm"
            tone="muted"
            strikethrough
          />
          <BasePrice
            :amount="lineTotal"
            :currency="props.item.currency"
            :size="props.compact ? 'md' : 'lg'"
            :tone="lineOriginalTotal && lineOriginalTotal > lineTotal ? 'sale' : 'primary'"
          />
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.cart-item {
  display: flex;
  gap: var(--space-4);
  padding: var(--space-4);
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.cart-item--compact {
  gap: var(--space-3);
  padding: var(--space-3);
}

.cart-item__media {
  width: 96px;
  flex-shrink: 0;
}

.cart-item--compact .cart-item__media {
  width: 72px;
}

.cart-item__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.cart-item__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-2);
}

.cart-item__title-wrap {
  min-width: 0;
}

.cart-item__brand {
  display: block;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-accent);
}

.cart-item__title {
  margin: 2px 0 0;
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--color-text);
  line-height: 1.3;
}

.cart-item__remove {
  margin: -6px -6px 0 0;
}

.cart-item__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.cart-item__swatch {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: var(--radius-full);
  border: 1px solid rgba(0, 0, 0, 0.15);
  margin-right: 4px;
  vertical-align: middle;
}

.cart-item__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: auto;
  padding-top: var(--space-1);
}

.cart-item__stepper {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
}

.cart-item__step-btn {
  width: 32px;
  height: 32px;
  border-radius: 0;
}

.cart-item__qty {
  min-width: 28px;
  text-align: center;
  font-size: var(--text-xs);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.cart-item__prices {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-2);
}
</style>
