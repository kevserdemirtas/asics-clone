<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    src?: string | null
    alt?: string
    name?: string
    size?: 'sm' | 'md' | 'lg' | 'xl'
    shape?: 'circle' | 'rounded'
  }>(),
  {
    src: null,
    alt: 'Kullanıcı avatarı',
    name: '',
    size: 'md',
    shape: 'circle',
  },
)

const imageError = ref(false)

watch(
  () => props.src,
  () => {
    imageError.value = false
  },
)

const initials = computed(() => {
  const parts = props.name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''
  return `${first}${last}`.toLocaleUpperCase('tr-TR')
})

const showImage = computed(() => Boolean(props.src) && !imageError.value)
</script>

<template>
  <span
    class="base-avatar"
    :class="[`base-avatar--${props.size}`, `base-avatar--${props.shape}`]"
    :aria-label="props.alt || props.name"
    role="img"
  >
    <img
      v-if="showImage"
      :src="props.src ?? undefined"
      :alt="props.alt || props.name"
      class="base-avatar__img"
      @error="imageError = true"
    >
    <span v-else class="base-avatar__initials">{{ initials }}</span>
  </span>
</template>

<style scoped>
.base-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-weight: 700;
  overflow: hidden;
  flex-shrink: 0;
  user-select: none;
}

.base-avatar--circle {
  border-radius: var(--radius-full);
}

.base-avatar--rounded {
  border-radius: var(--radius-sm);
}

.base-avatar--sm {
  width: 32px;
  height: 32px;
  font-size: var(--text-xs);
}

.base-avatar--md {
  width: 40px;
  height: 40px;
  font-size: var(--text-sm);
}

.base-avatar--lg {
  width: 52px;
  height: 52px;
  font-size: var(--text-base);
}

.base-avatar--xl {
  width: 68px;
  height: 68px;
  font-size: var(--text-xl);
}

.base-avatar__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.base-avatar__initials {
  letter-spacing: 0.03em;
}
</style>
