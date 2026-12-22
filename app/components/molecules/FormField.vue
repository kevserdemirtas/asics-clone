<script setup lang="ts">
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    label: string
    forId?: string
    required?: boolean
    error?: string
    hint?: string
  }>(),
  {
    forId: undefined,
    required: false,
    error: undefined,
    hint: undefined,
  },
)
</script>

<template>
  <div class="form-field" :class="{ 'form-field--error': Boolean(props.error) }">
    <label :for="props.forId" class="form-field__label">
      {{ props.label }}
      <span v-if="props.required" class="form-field__required" aria-hidden="true">*</span>
    </label>
    <div class="form-field__control">
      <slot />
    </div>
    <p v-if="props.error" class="form-field__message form-field__message--error" role="alert">
      <BaseIcon name="x-circle" :size="14" color="var(--color-danger)" />
      <span>{{ props.error }}</span>
    </p>
    <p v-else-if="props.hint" class="form-field__message form-field__message--hint">
      {{ props.hint }}
    </p>
  </div>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.form-field__label {
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.03em;
  text-transform: uppercase;
  color: var(--color-text);
}

.form-field__required {
  color: var(--color-danger);
  margin-left: 2px;
}

.form-field__control {
  width: 100%;
}

.form-field__message {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  font-size: var(--text-xs);
  line-height: 1.4;
}

.form-field__message--error {
  color: var(--color-danger);
  font-weight: 500;
}

.form-field__message--hint {
  color: var(--color-text-muted);
}
</style>
