<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from './BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    value: number
    max?: number
    size?: 'sm' | 'md' | 'lg'
    showValue?: boolean
  }>(),
  {
    max: 5,
    size: 'md',
    showValue: false,
  },
)

const clampedValue = computed(() => Math.min(props.max, Math.max(0, props.value)))

const iconSize = computed(() => {
  if (props.size === 'sm') return 13
  if (props.size === 'lg') return 20
  return 16
})

const stars = computed(() => {
  return Array.from({ length: props.max }, (_, idx) => {
    const fill = Math.min(1, Math.max(0, clampedValue.value - idx))
    return { index: idx + 1, percent: Math.round(fill * 100) }
  })
})
</script>

<template>
  <div
    class="base-rating"
    :class="`base-rating--${props.size}`"
    role="img"
    :aria-label="`${props.max} üzerinden ${clampedValue.toFixed(1)} yıldız`"
  >
    <div class="base-rating__stars" aria-hidden="true">
      <span v-for="star in stars" :key="star.index" class="base-rating__star">
        <BaseIcon name="star-filled" :size="iconSize" color="var(--color-border-strong)" />
        <span class="base-rating__fill" :style="{ width: `${star.percent}%` }">
          <BaseIcon name="star-filled" :size="iconSize" color="var(--color-rating)" />
        </span>
      </span>
    </div>
    <span v-if="props.showValue" class="base-rating__value">
      {{ clampedValue.toFixed(1) }}
    </span>
  </div>
</template>

<style scoped>
.base-rating {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.base-rating__stars {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.base-rating__star {
  position: relative;
  display: inline-flex;
  line-height: 0;
}

.base-rating__fill {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  overflow: hidden;
  display: inline-flex;
  white-space: nowrap;
}

.base-rating__value {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--color-text);
  line-height: 1;
}

.base-rating--sm .base-rating__value {
  font-size: var(--text-xs);
}

.base-rating--md .base-rating__value {
  font-size: var(--text-sm);
}

.base-rating--lg .base-rating__value {
  font-size: var(--text-base);
}
</style>
