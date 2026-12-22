<script setup lang="ts">
import BaseIcon from './BaseIcon.vue'

export interface SelectOption {
  label: string
  value: string | number
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    options: SelectOption[]
    id?: string
    name?: string
    placeholder?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    invalid?: boolean
    ariaLabel?: string
  }>(),
  {
    modelValue: '',
    id: undefined,
    name: undefined,
    placeholder: undefined,
    size: 'md',
    disabled: false,
    invalid: false,
    ariaLabel: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'change', value: string): void
}>()

function onChange(event: Event): void {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
  emit('change', target.value)
}
</script>

<template>
  <div
    class="base-select-wrap"
    :class="[
      `base-select-wrap--${props.size}`,
      {
        'base-select-wrap--invalid': props.invalid,
        'base-select-wrap--disabled': props.disabled,
      },
    ]"
  >
    <select
      :id="props.id"
      :name="props.name"
      :value="props.modelValue"
      :disabled="props.disabled"
      :aria-invalid="props.invalid ? 'true' : undefined"
      :aria-label="props.ariaLabel"
      class="base-select"
      @change="onChange"
    >
      <option v-if="props.placeholder" value="" disabled>
        {{ props.placeholder }}
      </option>
      <option
        v-for="option in props.options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>
    <span class="base-select__icon" aria-hidden="true">
      <BaseIcon name="chevron-down" :size="16" />
    </span>
  </div>
</template>

<style scoped>
.base-select-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 100%;
  background-color: var(--color-white);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.base-select-wrap:hover:not(.base-select-wrap--disabled) {
  border-color: var(--color-primary);
}

.base-select-wrap:focus-within {
  border-color: var(--color-primary);
  box-shadow: var(--focus-ring);
}

.base-select-wrap--invalid {
  border-color: var(--color-danger);
}

.base-select-wrap--disabled {
  background-color: var(--color-surface);
  opacity: 0.65;
}

.base-select-wrap--sm {
  height: 36px;
}

.base-select-wrap--md {
  height: 44px;
}

.base-select-wrap--lg {
  height: 52px;
}

.base-select {
  width: 100%;
  height: 100%;
  appearance: none;
  background: transparent;
  border: none;
  outline: none;
  padding: 0 var(--space-10) 0 var(--space-3);
  color: var(--color-text);
  font-size: var(--text-sm);
  font-weight: 500;
  cursor: pointer;
}

.base-select:disabled {
  cursor: not-allowed;
}

.base-select__icon {
  position: absolute;
  right: var(--space-3);
  display: inline-flex;
  pointer-events: none;
  color: var(--color-text-secondary);
}
</style>
