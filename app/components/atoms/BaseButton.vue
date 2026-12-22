<script setup lang="ts">
import { computed } from 'vue'
import BaseSpinner from './BaseSpinner.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'accent'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    loading?: boolean
    block?: boolean
    pill?: boolean
    iconOnly?: boolean
    ariaLabel?: string
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    loading: false,
    block: false,
    pill: false,
    iconOnly: false,
    ariaLabel: undefined,
  },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const isDisabled = computed(() => props.disabled || props.loading)

const spinnerTone = computed<'primary' | 'white' | 'neutral'>(() => {
  if (props.variant === 'primary' || props.variant === 'danger' || props.variant === 'accent') {
    return 'white'
  }
  return 'primary'
})

function handleClick(event: MouseEvent): void {
  if (isDisabled.value) return
  emit('click', event)
}
</script>

<template>
  <button
    :type="props.type"
    class="base-button"
    :class="[
      `base-button--${props.variant}`,
      `base-button--${props.size}`,
      {
        'base-button--block': props.block,
        'base-button--pill': props.pill,
        'base-button--icon-only': props.iconOnly,
        'base-button--loading': props.loading,
      },
    ]"
    :disabled="isDisabled"
    :aria-busy="props.loading ? 'true' : undefined"
    :aria-label="props.ariaLabel"
    @click="handleClick"
  >
    <BaseSpinner v-if="props.loading" size="sm" :tone="spinnerTone" />
    <span class="base-button__content">
      <slot />
    </span>
  </button>
</template>

<style scoped>
.base-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  border: 1.5px solid transparent;
  border-radius: var(--radius-xs);
  cursor: pointer;
  white-space: nowrap;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    transform var(--transition-fast);
  user-select: none;
}

.base-button:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.base-button:active:not(:disabled) {
  transform: translateY(1px);
}

.base-button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.base-button__content {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
}

/* Sizes */
.base-button--sm {
  height: 36px;
  padding: 0 var(--space-4);
  font-size: var(--text-xs);
}

.base-button--md {
  height: 44px;
  padding: 0 var(--space-6);
  font-size: var(--text-sm);
}

.base-button--lg {
  height: 52px;
  padding: 0 var(--space-8);
  font-size: var(--text-sm);
}

/* Variants */
.base-button--primary {
  background-color: var(--color-primary);
  color: var(--color-white);
}
.base-button--primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
}

.base-button--accent {
  background-color: var(--color-accent);
  color: var(--color-white);
}
.base-button--accent:hover:not(:disabled) {
  background-color: var(--color-accent-hover);
}

.base-button--secondary {
  background-color: var(--color-surface);
  color: var(--color-primary);
  border-color: var(--color-border);
}
.base-button--secondary:hover:not(:disabled) {
  background-color: var(--color-surface-alt);
  border-color: var(--color-border-strong);
}

.base-button--outline {
  background-color: transparent;
  color: var(--color-primary);
  border-color: var(--color-primary);
}
.base-button--outline:hover:not(:disabled) {
  background-color: var(--color-primary-soft);
}

.base-button--ghost {
  background-color: transparent;
  color: var(--color-text);
  text-transform: none;
  font-weight: 600;
}
.base-button--ghost:hover:not(:disabled) {
  background-color: var(--color-surface);
  color: var(--color-primary);
}

.base-button--danger {
  background-color: var(--color-danger);
  color: var(--color-white);
}
.base-button--danger:hover:not(:disabled) {
  background-color: #a91919;
}

.base-button--block {
  width: 100%;
}

.base-button--pill {
  border-radius: var(--radius-full);
}

.base-button--icon-only {
  padding: 0;
}
.base-button--icon-only.base-button--sm {
  width: 36px;
}
.base-button--icon-only.base-button--md {
  width: 44px;
}
.base-button--icon-only.base-button--lg {
  width: 52px;
}
</style>
