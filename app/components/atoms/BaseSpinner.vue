<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    tone?: 'primary' | 'white' | 'neutral'
    label?: string
  }>(),
  {
    size: 'md',
    tone: 'primary',
    label: 'Yükleniyor',
  },
)
</script>

<template>
  <span
    class="base-spinner"
    :class="[`base-spinner--${props.size}`, `base-spinner--${props.tone}`]"
    role="status"
    :aria-label="props.label"
  />
</template>

<style scoped>
.base-spinner {
  display: inline-block;
  border-radius: var(--radius-full);
  border-style: solid;
  border-color: currentColor;
  border-right-color: transparent;
  animation: asics-spin 0.65s linear infinite;
  flex-shrink: 0;
}

.base-spinner--sm {
  width: 14px;
  height: 14px;
  border-width: 2px;
}

.base-spinner--md {
  width: 20px;
  height: 20px;
  border-width: 2.5px;
}

.base-spinner--lg {
  width: 32px;
  height: 32px;
  border-width: 3px;
}

.base-spinner--primary {
  color: var(--color-primary);
}

.base-spinner--white {
  color: var(--color-white);
}

.base-spinner--neutral {
  color: var(--color-text-muted);
}
</style>
