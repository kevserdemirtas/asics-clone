<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    modelValue: number
    min?: number
    max?: number
    disabled?: boolean
    size?: 'sm' | 'md'
  }>(),
  {
    min: 1,
    max: 99,
    disabled: false,
    size: 'md',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'change', value: number): void
}>()

const canDecrease = computed(() => !props.disabled && props.modelValue > props.min)
const canIncrease = computed(() => !props.disabled && props.modelValue < props.max)

function updateValue(next: number): void {
  const clamped = Math.min(props.max, Math.max(props.min, next))
  if (clamped === props.modelValue) return
  emit('update:modelValue', clamped)
  emit('change', clamped)
}
</script>

<template>
  <div
    class="quantity-selector"
    :class="`quantity-selector--${props.size}`"
    role="group"
    aria-label="Adet seçici"
  >
    <BaseButton
      variant="ghost"
      :size="props.size"
      icon-only
      :disabled="!canDecrease"
      aria-label="Adedi azalt"
      class="quantity-selector__btn"
      @click="updateValue(props.modelValue - 1)"
    >
      <BaseIcon name="minus" :size="props.size === 'sm' ? 14 : 16" />
    </BaseButton>
    <span class="quantity-selector__value" aria-live="polite">
      {{ props.modelValue }}
    </span>
    <BaseButton
      variant="ghost"
      :size="props.size"
      icon-only
      :disabled="!canIncrease"
      aria-label="Adedi artır"
      class="quantity-selector__btn"
      @click="updateValue(props.modelValue + 1)"
    >
      <BaseIcon name="plus" :size="props.size === 'sm' ? 14 : 16" />
    </BaseButton>
  </div>
</template>

<style scoped>
.quantity-selector {
  display: inline-flex;
  align-items: center;
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  background-color: var(--color-white);
  overflow: hidden;
}

.quantity-selector__value {
  min-width: 34px;
  text-align: center;
  font-size: var(--text-sm);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
  user-select: none;
}

.quantity-selector--sm .quantity-selector__value {
  min-width: 28px;
  font-size: var(--text-xs);
}

.quantity-selector__btn {
  border-radius: 0;
  border: none;
}
</style>
