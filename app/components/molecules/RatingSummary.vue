<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseRating from '~/components/atoms/BaseRating.vue'

export interface RatingDistributionItem {
  stars: number
  count: number
}

const props = withDefaults(
  defineProps<{
    rating: number
    reviewCount: number
    distribution?: RatingDistributionItem[]
    compact?: boolean
  }>(),
  {
    distribution: () => [],
    compact: false,
  },
)

const normalizedDistribution = computed(() => {
  if (props.distribution.length === 0) return []
  const total = Math.max(1, props.reviewCount || props.distribution.reduce((sum, item) => sum + item.count, 0))
  return [...props.distribution]
    .sort((a, b) => b.stars - a.stars)
    .map((item) => ({
      ...item,
      percent: Math.round((item.count / total) * 100),
    }))
})
</script>

<template>
  <div v-if="props.compact" class="rating-summary rating-summary--compact">
    <BaseRating :value="props.rating" size="sm" show-value />
    <span class="rating-summary__count">({{ props.reviewCount }})</span>
  </div>

  <div v-else class="rating-summary rating-summary--full">
    <div class="rating-summary__score-col">
      <span class="rating-summary__big-score">{{ props.rating.toFixed(1) }}</span>
      <BaseRating :value="props.rating" size="md" />
      <span class="rating-summary__total">{{ props.reviewCount }} değerlendirme</span>
    </div>

    <div v-if="normalizedDistribution.length > 0" class="rating-summary__bars">
      <div
        v-for="row in normalizedDistribution"
        :key="row.stars"
        class="rating-summary__row"
      >
        <span class="rating-summary__label">
          {{ row.stars }}
          <BaseIcon name="star-filled" :size="12" color="var(--color-rating)" />
        </span>
        <div class="rating-summary__track" aria-hidden="true">
          <div class="rating-summary__fill" :style="{ width: `${row.percent}%` }" />
        </div>
        <span class="rating-summary__row-count">{{ row.count }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rating-summary--compact {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.rating-summary__count {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}

.rating-summary--full {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-8);
  padding: var(--space-5);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.rating-summary__score-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  min-width: 140px;
}

.rating-summary__big-score {
  font-size: 2.5rem;
  font-weight: 800;
  line-height: 1;
  color: var(--color-primary);
  font-variant-numeric: tabular-nums;
}

.rating-summary__total {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
}

.rating-summary__bars {
  flex: 1;
  min-width: 220px;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.rating-summary__row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.rating-summary__label {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  width: 30px;
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--color-text);
  font-variant-numeric: tabular-nums;
}

.rating-summary__track {
  flex: 1;
  height: 8px;
  background-color: var(--color-border);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.rating-summary__fill {
  height: 100%;
  background-color: var(--color-primary);
  border-radius: var(--radius-full);
  transition: width var(--transition-base);
}

.rating-summary__row-count {
  width: 32px;
  text-align: right;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  font-variant-numeric: tabular-nums;
}
</style>
