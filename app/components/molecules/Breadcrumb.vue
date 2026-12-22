<script setup lang="ts">
import BaseIcon from '~/components/atoms/BaseIcon.vue'

export interface BreadcrumbItem {
  label: string
  to?: string
}

const props = defineProps<{
  items: BreadcrumbItem[]
}>()

const emit = defineEmits<{
  (e: 'navigate', item: BreadcrumbItem): void
}>()
</script>

<template>
  <nav class="breadcrumb" aria-label="Sayfa yolu">
    <ol class="breadcrumb__list">
      <li
        v-for="(item, index) in props.items"
        :key="`${item.label}-${index}`"
        class="breadcrumb__item"
      >
        <NuxtLink
          v-if="item.to && index < props.items.length - 1"
          :to="item.to"
          class="breadcrumb__link"
          @click="emit('navigate', item)"
        >
          {{ item.label }}
        </NuxtLink>
        <span
          v-else
          class="breadcrumb__current"
          :aria-current="index === props.items.length - 1 ? 'page' : undefined"
        >
          {{ item.label }}
        </span>
        <BaseIcon
          v-if="index < props.items.length - 1"
          name="chevron-right"
          :size="14"
          color="var(--color-text-muted)"
          class="breadcrumb__sep"
        />
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.breadcrumb__list {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.breadcrumb__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-xs);
}

.breadcrumb__link {
  color: var(--color-text-muted);
  text-decoration: none;
  font-weight: 500;
  transition: color var(--transition-fast);
}

.breadcrumb__link:hover {
  color: var(--color-primary);
  text-decoration: underline;
}

.breadcrumb__current {
  color: var(--color-text);
  font-weight: 600;
}

.breadcrumb__sep {
  opacity: 0.7;
}
</style>
