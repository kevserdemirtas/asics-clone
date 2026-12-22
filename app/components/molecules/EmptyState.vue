<script setup lang="ts">
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { IconName } from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    icon?: IconName
    title: string
    description?: string
    actionText?: string
  }>(),
  {
    icon: 'package',
    description: undefined,
    actionText: undefined,
  },
)

const emit = defineEmits<{
  (e: 'action'): void
}>()
</script>

<template>
  <div class="empty-state">
    <div class="empty-state__icon-wrap">
      <BaseIcon :name="props.icon" :size="32" color="var(--color-primary)" />
    </div>
    <h3 class="empty-state__title">{{ props.title }}</h3>
    <p v-if="props.description" class="empty-state__description">
      {{ props.description }}
    </p>
    <div v-if="props.actionText || $slots.action" class="empty-state__action">
      <slot name="action">
        <BaseButton variant="primary" size="md" @click="emit('action')">
          {{ props.actionText }}
        </BaseButton>
      </slot>
    </div>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: var(--space-12) var(--space-6);
  background-color: var(--color-surface);
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-sm);
  gap: var(--space-3);
}

.empty-state__icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 68px;
  height: 68px;
  border-radius: var(--radius-full);
  background-color: var(--color-primary-soft);
  margin-bottom: var(--space-1);
}

.empty-state__title {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--color-primary);
}

.empty-state__description {
  margin: 0;
  max-width: 420px;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.empty-state__action {
  margin-top: var(--space-2);
}
</style>
