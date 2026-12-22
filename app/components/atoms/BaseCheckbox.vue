<script setup lang="ts">
import BaseIcon from './BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    modelValue?: boolean
    id?: string
    name?: string
    value?: string
    label?: string
    disabled?: boolean
    count?: number
  }>(),
  {
    modelValue: false,
    id: undefined,
    name: undefined,
    value: undefined,
    label: undefined,
    disabled: false,
    count: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', checked: boolean): void
  (e: 'change', checked: boolean): void
}>()

function onChange(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.checked)
  emit('change', target.checked)
}
</script>

<template>
  <label
    class="base-checkbox"
    :class="{ 'base-checkbox--disabled': props.disabled }"
    :for="props.id"
  >
    <input
      :id="props.id"
      type="checkbox"
      class="base-checkbox__native"
      :name="props.name"
      :value="props.value"
      :checked="props.modelValue"
      :disabled="props.disabled"
      @change="onChange"
    >
    <span class="base-checkbox__box" :class="{ 'base-checkbox__box--checked': props.modelValue }">
      <BaseIcon v-if="props.modelValue" name="check" :size="12" :stroke-width="3" color="#ffffff" />
    </span>
    <span v-if="props.label || $slots.default" class="base-checkbox__label">
      <slot>{{ props.label }}</slot>
    </span>
    <span v-if="props.count !== undefined" class="base-checkbox__count">
      ({{ props.count }})
    </span>
  </label>
</template>

<style scoped>
.base-checkbox {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
  user-select: none;
  font-size: var(--text-sm);
  color: var(--color-text);
  line-height: 1.4;
}

.base-checkbox--disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.base-checkbox__native {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}

.base-checkbox__box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  background-color: var(--color-white);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  transition:
    background-color var(--transition-fast),
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.base-checkbox:hover:not(.base-checkbox--disabled) .base-checkbox__box {
  border-color: var(--color-primary);
}

.base-checkbox__native:focus-visible + .base-checkbox__box {
  box-shadow: var(--focus-ring);
}

.base-checkbox__box--checked {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
}

.base-checkbox__label {
  flex: 1;
}

.base-checkbox__count {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}
</style>
