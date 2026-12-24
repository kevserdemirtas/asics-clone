<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'
import BaseIcon from './BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    src: string
    alt: string
    aspectRatio?: 'square' | '4/3' | '16/9' | '3/4' | 'auto'
    fit?: 'cover' | 'contain'
    rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full'
    lazy?: boolean
  }>(),
  {
    aspectRatio: 'auto',
    fit: 'cover',
    rounded: 'none',
    lazy: true,
  },
)

const isLoaded = ref(false)
const hasError = ref(false)
const imageElement = ref<HTMLImageElement | null>(null)

function syncImageState(): void {
  const image = imageElement.value
  if (!image?.complete) return

  if (image.naturalWidth > 0) {
    isLoaded.value = true
    hasError.value = false
  } else {
    isLoaded.value = false
    hasError.value = true
  }
}

onMounted(async () => {
  await nextTick()
  syncImageState()
})

watch(
  () => props.src,
  async () => {
    isLoaded.value = false
    hasError.value = false
    await nextTick()
    syncImageState()
  },
  { flush: 'post' },
)
</script>

<template>
  <div
    class="base-image"
    :class="[
      `base-image--rounded-${props.rounded}`,
      props.aspectRatio !== 'auto' ? `base-image--ratio-${props.aspectRatio.replace('/', '-')}` : '',
    ]"
  >
    <div v-if="!isLoaded && !hasError" class="base-image__shimmer" aria-hidden="true" />
    <div v-if="hasError" class="base-image__fallback" role="img" :aria-label="props.alt">
      <BaseIcon name="package" :size="28" color="var(--color-text-muted)" />
    </div>
    <img
      ref="imageElement"
      v-else
      :src="props.src"
      :alt="props.alt"
      :loading="props.lazy ? 'lazy' : 'eager'"
      class="base-image__img"
      :class="[`base-image__img--${props.fit}`, { 'base-image__img--loaded': isLoaded }]"
      @load="isLoaded = true"
      @error="hasError = true"
    >
  </div>
</template>

<style scoped>
.base-image {
  position: relative;
  width: 100%;
  overflow: hidden;
  background-color: var(--color-surface);
}

.base-image--ratio-square {
  aspect-ratio: 1 / 1;
}

.base-image--ratio-4-3 {
  aspect-ratio: 4 / 3;
}

.base-image--ratio-16-9 {
  aspect-ratio: 16 / 9;
}

.base-image--ratio-3-4 {
  aspect-ratio: 3 / 4;
}

.base-image--rounded-none {
  border-radius: 0;
}

.base-image--rounded-sm {
  border-radius: var(--radius-xs);
}

.base-image--rounded-md {
  border-radius: var(--radius-sm);
}

.base-image--rounded-lg {
  border-radius: var(--radius-lg);
}

.base-image--rounded-full {
  border-radius: var(--radius-full);
}

.base-image__shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, #eceff4 25%, #f5f6f8 50%, #eceff4 75%);
  background-size: 200% 100%;
  animation: asics-shimmer 1.4s ease-in-out infinite;
}

.base-image__img {
  width: 100%;
  height: 100%;
  display: block;
  opacity: 0;
  transition: opacity var(--transition-base);
}

.base-image__img--loaded {
  opacity: 1;
}

.base-image__img--cover {
  object-fit: cover;
}

.base-image__img--contain {
  object-fit: contain;
}

.base-image__fallback {
  width: 100%;
  height: 100%;
  min-height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-surface-alt);
}
</style>
