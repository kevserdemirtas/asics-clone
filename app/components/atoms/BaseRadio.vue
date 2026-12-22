<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    value: string | number
    id?: string
    name?: string
    label?: string
    disabled?: boolean
    count?: number
  }>(),
  {
    modelValue: '',
    id: undefined,
    name: undefined,
    label: undefined,
    disabled: false,
    count: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
}>()

const isChecked = computed(() => props.modelValue === props.value)

function onChange(): void {
  if (props.disabled) return
  emit('update:modelValue', props.value)
  emit('change', props.value)
}
</script>

<template>
  <label
    class="base-radio"
    :class="{ 'base-radio--disabled': props.disabled }"
    :for="props.id"
  >
    <input
      :id="props.id"
      type="radio"
      class="base-radio__native"
      :name="props.name"
      :value="props.value"
      :checked="isChecked"
      :disabled="props.disabled"
      @change="onChange"
    >
    <span class="base-radio__circle" :class="{ 'base-radio__circle--checked': isChecked }">
      <span v-if="isChecked" class="base-radio__dot" />
    </span>
    <span v-if="props.label || $slots.default" class="base-radio__label">
      <slot>{{ props.label }}</slot>
    </span>
    <span v-if="props.count !== undefined" class="base-radio__count">
      ({{ props.count }})
    </span>
  </label>
</template>

<style scoped>
.base-radio {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  cursor: pointer;
  user-select: none;
  font-size: var(--text-sm);
  color: var(--color-text);
  line-height: 1.4;
}

.base-radio--disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.base-radio__native {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}

.base-radio__circle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  background-color: var(--color-white);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-full);
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.base-radio:hover:not(.base-radio--disabled) .base-radio__circle {
  border-color: var(--color-primary);
}

.base-radio__native:focus-visible + .base-radio__circle {
  box-shadow: var(--focus-ring);
}

.base-radio__circle--checked {
  border-color: var(--color-primary);
}

.base-radio__dot {
  width: 8px;
  height: 8px;
  border-radius: var(--radius-full);
  background-color: var(--color-primary);
}

.base-radio__label {
  flex: 1;
}

.base-radio__count {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}
</style>
