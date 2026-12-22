<script setup lang="ts">
import { ref } from 'vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseDivider from '~/components/atoms/BaseDivider.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseRadio from '~/components/atoms/BaseRadio.vue'

export interface FilterOption {
  label: string
  value: string
  count?: number
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    title: string
    name: string
    options: FilterOption[]
    modelValue: string | string[]
    type?: 'checkbox' | 'radio'
    defaultOpen?: boolean
    showDivider?: boolean
  }>(),
  {
    type: 'checkbox',
    defaultOpen: true,
    showDivider: true,
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | string[]): void
}>()

const isOpen = ref(props.defaultOpen)

function isOptionChecked(value: string): boolean {
  if (Array.isArray(props.modelValue)) {
    return props.modelValue.includes(value)
  }
  return props.modelValue === value
}

function toggleCheckbox(value: string, checked: boolean): void {
  const current = Array.isArray(props.modelValue) ? [...props.modelValue] : []
  if (checked && !current.includes(value)) {
    current.push(value)
  } else if (!checked) {
    const idx = current.indexOf(value)
    if (idx !== -1) current.splice(idx, 1)
  }
  emit('update:modelValue', current)
}

function selectRadio(value: string | number): void {
  emit('update:modelValue', String(value))
}
</script>

<template>
  <section class="filter-group">
    <button
      type="button"
      class="filter-group__header"
      :aria-expanded="isOpen ? 'true' : 'false'"
      @click="isOpen = !isOpen"
    >
      <span class="filter-group__title">{{ props.title }}</span>
      <BaseIcon
        :name="isOpen ? 'chevron-up' : 'chevron-down'"
        :size="18"
        color="var(--color-text-secondary)"
      />
    </button>

    <div v-if="isOpen" class="filter-group__body">
      <div v-if="props.type === 'checkbox'" class="filter-group__list">
        <BaseCheckbox
          v-for="option in props.options"
          :id="`${props.name}-${option.value}`"
          :key="option.value"
          :name="props.name"
          :value="option.value"
          :label="option.label"
          :count="option.count"
          :disabled="option.disabled"
          :model-value="isOptionChecked(option.value)"
          @update:model-value="(checked) => toggleCheckbox(option.value, checked)"
        />
      </div>
      <div v-else class="filter-group__list">
        <BaseRadio
          v-for="option in props.options"
          :id="`${props.name}-${option.value}`"
          :key="option.value"
          :name="props.name"
          :value="option.value"
          :label="option.label"
          :count="option.count"
          :disabled="option.disabled"
          :model-value="Array.isArray(props.modelValue) ? (props.modelValue[0] ?? '') : props.modelValue"
          @update:model-value="selectRadio"
        />
      </div>
    </div>

    <BaseDivider v-if="props.showDivider" spacing="none" class="filter-group__divider" />
  </section>
</template>

<style scoped>
.filter-group {
  width: 100%;
}

.filter-group__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: var(--space-3) 0;
  border: none;
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.filter-group__title {
  font-size: var(--text-sm);
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--color-primary);
}

.filter-group__body {
  padding-bottom: var(--space-4);
}

.filter-group__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.filter-group__divider {
  margin-top: 2px;
}
</style>
