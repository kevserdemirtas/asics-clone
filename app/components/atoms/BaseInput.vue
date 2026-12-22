<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'number' | 'url'
    id?: string
    name?: string
    placeholder?: string
    autocomplete?: string
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    readonly?: boolean
    invalid?: boolean
    required?: boolean
    min?: number | string
    max?: number | string
    ariaLabel?: string
  }>(),
  {
    modelValue: '',
    type: 'text',
    id: undefined,
    name: undefined,
    placeholder: '',
    autocomplete: undefined,
    size: 'md',
    disabled: false,
    readonly: false,
    invalid: false,
    required: false,
    min: undefined,
    max: undefined,
    ariaLabel: undefined,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'focus', event: FocusEvent): void
  (e: 'blur', event: FocusEvent): void
  (e: 'keydown', event: KeyboardEvent): void
}>()

function onInput(event: Event): void {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div
    class="base-input-wrap"
    :class="[
      `base-input-wrap--${props.size}`,
      {
        'base-input-wrap--invalid': props.invalid,
        'base-input-wrap--disabled': props.disabled,
      },
    ]"
  >
    <span v-if="$slots.prefix" class="base-input__affix base-input__prefix">
      <slot name="prefix" />
    </span>
    <input
      :id="props.id"
      :name="props.name"
      :type="props.type"
      :value="props.modelValue"
      :placeholder="props.placeholder"
      :autocomplete="props.autocomplete"
      :disabled="props.disabled"
      :readonly="props.readonly"
      :required="props.required"
      :min="props.min"
      :max="props.max"
      :aria-invalid="props.invalid ? 'true' : undefined"
      :aria-label="props.ariaLabel"
      class="base-input"
      @input="onInput"
      @focus="emit('focus', $event)"
      @blur="emit('blur', $event)"
      @keydown="emit('keydown', $event)"
    >
    <span v-if="$slots.suffix" class="base-input__affix base-input__suffix">
      <slot name="suffix" />
    </span>
  </div>
</template>

<style scoped>
.base-input-wrap {
  display: flex;
  align-items: center;
  width: 100%;
  background-color: var(--color-white);
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.base-input-wrap:hover:not(.base-input-wrap--disabled) {
  border-color: var(--color-primary);
}

.base-input-wrap:focus-within {
  border-color: var(--color-primary);
  box-shadow: var(--focus-ring);
}

.base-input-wrap--invalid {
  border-color: var(--color-danger);
}

.base-input-wrap--invalid:focus-within {
  box-shadow: 0 0 0 3px rgba(200, 30, 30, 0.18);
}

.base-input-wrap--disabled {
  background-color: var(--color-surface);
  opacity: 0.65;
  cursor: not-allowed;
}

.base-input-wrap--sm {
  height: 36px;
}

.base-input-wrap--md {
  height: 44px;
}

.base-input-wrap--lg {
  height: 52px;
}

.base-input {
  flex: 1;
  width: 100%;
  min-width: 0;
  height: 100%;
  padding: 0 var(--space-3);
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-text);
  font-size: var(--text-sm);
}

.base-input::placeholder {
  color: var(--color-text-muted);
}

.base-input:disabled {
  cursor: not-allowed;
}

.base-input__affix {
  display: inline-flex;
  align-items: center;
  color: var(--color-text-muted);
  flex-shrink: 0;
}

.base-input__prefix {
  padding-left: var(--space-3);
}

.base-input__suffix {
  padding-right: var(--space-2);
}
</style>
