<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    width?: string
    height?: string
    variant?: 'text' | 'rect' | 'circle'
    animated?: boolean
  }>(),
  {
    width: '100%',
    height: '16px',
    variant: 'rect',
    animated: true,
  },
)
</script>

<template>
  <span
    class="base-skeleton"
    :class="[
      `base-skeleton--${props.variant}`,
      { 'base-skeleton--animated': props.animated },
    ]"
    :style="{
      width: props.width,
      height: props.variant === 'circle' ? props.width : props.height,
    }"
    aria-hidden="true"
  />
</template>

<style scoped>
.base-skeleton {
  display: inline-block;
  background-color: var(--color-surface-alt);
  border-radius: var(--radius-xs);
}

.base-skeleton--text {
  border-radius: var(--radius-xs);
}

.base-skeleton--rect {
  border-radius: var(--radius-sm);
}

.base-skeleton--circle {
  border-radius: var(--radius-full);
}

.base-skeleton--animated {
  background: linear-gradient(90deg, #e7ebf2 25%, #f4f6fa 50%, #e7ebf2 75%);
  background-size: 200% 100%;
  animation: asics-shimmer 1.35s ease-in-out infinite;
}
</style>
