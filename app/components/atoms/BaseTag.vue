<script setup lang="ts">
import BaseIcon from './BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'default' | 'primary' | 'outline' | 'dark'
    active?: boolean
    removable?: boolean
    clickable?: boolean
    removeLabel?: string
  }>(),
  {
    variant: 'default',
    active: false,
    removable: false,
    clickable: false,
    removeLabel: 'Etiketi kaldır',
  },
)

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
  (e: 'remove'): void
}>()
</script>

<template>
  <span
    class="base-tag"
    :class="[
      `base-tag--${props.variant}`,
      {
        'base-tag--active': props.active,
        'base-tag--clickable': props.clickable,
      },
    ]"
    :role="props.clickable ? 'button' : undefined"
    :tabindex="props.clickable ? 0 : undefined"
    @click="props.clickable && emit('click', $event)"
  >
    <span class="base-tag__label">
      <slot />
    </span>
    <button
      v-if="props.removable"
      type="button"
      class="base-tag__remove"
      :aria-label="props.removeLabel"
      @click.stop="emit('remove')"
    >
      <BaseIcon name="x" :size="12" :stroke-width="2.4" />
    </button>
  </span>
</template>

<style scoped>
.base-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  font-size: var(--text-xs);
  font-weight: 600;
  border-radius: var(--radius-full);
  border: 1px solid transparent;
  line-height: 1.2;
  white-space: nowrap;
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    color var(--transition-fast);
}

.base-tag--default {
  background-color: var(--color-surface);
  color: var(--color-text-secondary);
  border-color: var(--color-border);
}

.base-tag--primary {
  background-color: var(--color-primary-soft);
  color: var(--color-primary);
  border-color: transparent;
}

.base-tag--outline {
  background-color: var(--color-white);
  color: var(--color-text);
  border-color: var(--color-border-strong);
}

.base-tag--dark {
  background-color: var(--color-primary);
  color: var(--color-white);
}

.base-tag--active {
  background-color: var(--color-primary);
  color: var(--color-white);
  border-color: var(--color-primary);
}

.base-tag--clickable {
  cursor: pointer;
}

.base-tag--clickable:hover:not(.base-tag--active) {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.base-tag__remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 1px;
  margin-right: -3px;
  background: transparent;
  border: none;
  border-radius: var(--radius-full);
  color: currentColor;
  cursor: pointer;
  opacity: 0.75;
}

.base-tag__remove:hover {
  opacity: 1;
}
</style>
