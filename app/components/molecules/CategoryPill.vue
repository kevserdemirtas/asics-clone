<script setup lang="ts">
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { IconName } from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    label: string
    icon?: IconName
    count?: number
    active?: boolean
  }>(),
  {
    icon: undefined,
    count: undefined,
    active: false,
  },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()
</script>

<template>
  <button
    type="button"
    class="category-pill"
    :class="{ 'category-pill--active': props.active }"
    :aria-pressed="props.active ? 'true' : 'false'"
    @click="emit('click', $event)"
  >
    <BaseIcon
      v-if="props.icon"
      :name="props.icon"
      :size="16"
      :color="props.active ? '#ffffff' : 'var(--color-primary)'"
    />
    <span class="category-pill__label">{{ props.label }}</span>
    <BaseBadge
      v-if="props.count !== undefined"
      :variant="props.active ? 'neutral' : 'primary'"
      size="sm"
      pill
      class="category-pill__count"
    >
      {{ props.count }}
    </BaseBadge>
  </button>
</template>

<style scoped>
.category-pill {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: 9px 16px;
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  background-color: var(--color-white);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast),
    transform var(--transition-fast);
}

.category-pill:hover:not(.category-pill--active) {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
  color: var(--color-primary);
}

.category-pill:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.category-pill--active {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-white);
}

.category-pill__count {
  font-variant-numeric: tabular-nums;
}

.category-pill--active .category-pill__count {
  background-color: rgba(255, 255, 255, 0.2);
  color: var(--color-white);
}
</style>
