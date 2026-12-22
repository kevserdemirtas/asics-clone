<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'sale' | 'new' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
    size?: 'sm' | 'md'
    pill?: boolean
  }>(),
  {
    variant: 'primary',
    size: 'md',
    pill: false,
  },
)
</script>

<template>
  <span
    class="base-badge"
    :class="[
      `base-badge--${props.variant}`,
      `base-badge--${props.size}`,
      { 'base-badge--pill': props.pill },
    ]"
  >
    <slot />
  </span>
</template>

<style scoped>
.base-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border-radius: var(--radius-xs);
  line-height: 1;
  white-space: nowrap;
}

.base-badge--sm {
  padding: 3px 6px;
  font-size: 0.65rem;
}

.base-badge--md {
  padding: 5px 9px;
  font-size: 0.7rem;
}

.base-badge--pill {
  border-radius: var(--radius-full);
}

.base-badge--primary {
  background-color: var(--color-primary);
  color: var(--color-white);
}

.base-badge--sale {
  background-color: var(--color-sale);
  color: var(--color-white);
}

.base-badge--new {
  background-color: var(--color-accent);
  color: var(--color-white);
}

.base-badge--success {
  background-color: var(--color-success-soft);
  color: var(--color-success);
}

.base-badge--warning {
  background-color: var(--color-warning-soft);
  color: var(--color-warning);
}

.base-badge--danger {
  background-color: var(--color-danger-soft);
  color: var(--color-danger);
}

.base-badge--info {
  background-color: var(--color-info-soft);
  color: var(--color-info);
}

.base-badge--neutral {
  background-color: var(--color-surface-alt);
  color: var(--color-text-secondary);
}
</style>
