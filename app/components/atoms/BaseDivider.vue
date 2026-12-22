<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical'
    label?: string
    spacing?: 'none' | 'sm' | 'md' | 'lg'
  }>(),
  {
    orientation: 'horizontal',
    label: undefined,
    spacing: 'md',
  },
)
</script>

<template>
  <div
    v-if="props.orientation === 'horizontal' && props.label"
    class="base-divider-label"
    :class="`base-divider--space-${props.spacing}`"
    role="separator"
  >
    <span class="base-divider-label__line" />
    <span class="base-divider-label__text">{{ props.label }}</span>
    <span class="base-divider-label__line" />
  </div>
  <hr
    v-else-if="props.orientation === 'horizontal'"
    class="base-divider base-divider--horizontal"
    :class="`base-divider--space-${props.spacing}`"
  >
  <span
    v-else
    class="base-divider base-divider--vertical"
    :class="`base-divider--space-${props.spacing}`"
    role="separator"
    aria-orientation="vertical"
  />
</template>

<style scoped>
.base-divider {
  border: none;
  margin: 0;
  background-color: var(--color-border);
  flex-shrink: 0;
}

.base-divider--horizontal {
  width: 100%;
  height: 1px;
}

.base-divider--vertical {
  display: inline-block;
  width: 1px;
  min-height: 16px;
  align-self: stretch;
}

.base-divider--horizontal.base-divider--space-none,
.base-divider-label.base-divider--space-none {
  margin: 0;
}
.base-divider--horizontal.base-divider--space-sm,
.base-divider-label.base-divider--space-sm {
  margin: var(--space-2) 0;
}
.base-divider--horizontal.base-divider--space-md,
.base-divider-label.base-divider--space-md {
  margin: var(--space-4) 0;
}
.base-divider--horizontal.base-divider--space-lg,
.base-divider-label.base-divider--space-lg {
  margin: var(--space-8) 0;
}

.base-divider--vertical.base-divider--space-sm {
  margin: 0 var(--space-2);
}
.base-divider--vertical.base-divider--space-md {
  margin: 0 var(--space-4);
}
.base-divider--vertical.base-divider--space-lg {
  margin: 0 var(--space-6);
}

.base-divider-label {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
}

.base-divider-label__line {
  flex: 1;
  height: 1px;
  background-color: var(--color-border);
}

.base-divider-label__text {
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-text-muted);
  white-space: nowrap;
}
</style>
