<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    loading?: boolean
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    placeholder: 'Ürün, marka veya kategori ara...',
    loading: false,
    size: 'md',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'search', query: string): void
  (e: 'clear'): void
}>()

function handleSubmit(): void {
  emit('search', props.modelValue.trim())
}

function handleClear(): void {
  emit('update:modelValue', '')
  emit('clear')
}
</script>

<template>
  <form class="search-bar" role="search" @submit.prevent="handleSubmit">
    <BaseInput
      :model-value="props.modelValue"
      type="search"
      :size="props.size"
      :placeholder="props.placeholder"
      aria-label="Ürün ara"
      @update:model-value="emit('update:modelValue', $event)"
    >
      <template #prefix>
        <BaseIcon name="search" :size="18" color="var(--color-text-muted)" />
      </template>
      <template v-if="props.modelValue" #suffix>
        <button
          type="button"
          class="search-bar__clear"
          aria-label="Aramayı temizle"
          @click="handleClear"
        >
          <BaseIcon name="x" :size="16" />
        </button>
      </template>
    </BaseInput>
    <BaseButton
      type="submit"
      variant="primary"
      :size="props.size"
      :loading="props.loading"
      class="search-bar__submit"
    >
      Ara
    </BaseButton>
  </form>
</template>

<style scoped>
.search-bar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
}

.search-bar__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: var(--color-text-muted);
  border-radius: var(--radius-full);
  cursor: pointer;
  transition:
    color var(--transition-fast),
    background-color var(--transition-fast);
}

.search-bar__clear:hover {
  color: var(--color-primary);
  background-color: var(--color-surface);
}

.search-bar__submit {
  flex-shrink: 0;
}
</style>
