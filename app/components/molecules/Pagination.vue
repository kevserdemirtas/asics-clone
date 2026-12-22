<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    currentPage: number
    totalPages: number
    siblingCount?: number
  }>(),
  {
    siblingCount: 1,
  },
)

const emit = defineEmits<{
  (e: 'update:currentPage', page: number): void
  (e: 'change', page: number): void
}>()

type PageEntry = number | 'ellipsis-left' | 'ellipsis-right'

const pageEntries = computed<PageEntry[]>(() => {
  const total = Math.max(1, props.totalPages)
  const current = Math.min(total, Math.max(1, props.currentPage))
  const siblings = props.siblingCount

  if (total <= 5 + siblings * 2) {
    return Array.from({ length: total }, (_, idx) => idx + 1)
  }

  const left = Math.max(2, current - siblings)
  const right = Math.min(total - 1, current + siblings)
  const entries: PageEntry[] = [1]

  if (left > 2) entries.push('ellipsis-left')
  for (let i = left; i <= right; i += 1) {
    entries.push(i)
  }
  if (right < total - 1) entries.push('ellipsis-right')

  entries.push(total)
  return entries
})

function goToPage(page: number): void {
  if (page < 1 || page > props.totalPages || page === props.currentPage) return
  emit('update:currentPage', page)
  emit('change', page)
}
</script>

<template>
  <nav v-if="props.totalPages > 1" class="pagination" aria-label="Sayfalama">
    <BaseButton
      variant="outline"
      size="sm"
      icon-only
      :disabled="props.currentPage <= 1"
      aria-label="Önceki sayfa"
      @click="goToPage(props.currentPage - 1)"
    >
      <BaseIcon name="chevron-left" :size="16" />
    </BaseButton>

    <template v-for="entry in pageEntries" :key="entry">
      <span
        v-if="typeof entry !== 'number'"
        class="pagination__ellipsis"
        aria-hidden="true"
      >
        …
      </span>
      <BaseButton
        v-else
        :variant="entry === props.currentPage ? 'primary' : 'secondary'"
        size="sm"
        class="pagination__page"
        :aria-current="entry === props.currentPage ? 'page' : undefined"
        :aria-label="`Sayfa ${entry}`"
        @click="goToPage(entry)"
      >
        {{ entry }}
      </BaseButton>
    </template>

    <BaseButton
      variant="outline"
      size="sm"
      icon-only
      :disabled="props.currentPage >= props.totalPages"
      aria-label="Sonraki sayfa"
      @click="goToPage(props.currentPage + 1)"
    >
      <BaseIcon name="chevron-right" :size="16" />
    </BaseButton>
  </nav>
</template>

<style scoped>
.pagination {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.pagination__page {
  min-width: 36px;
  padding: 0 var(--space-3);
  font-variant-numeric: tabular-nums;
}

.pagination__ellipsis {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  color: var(--color-text-muted);
  font-weight: 700;
}
</style>
