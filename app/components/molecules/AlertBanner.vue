<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { IconName } from '~/components/atoms/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    variant?: 'info' | 'success' | 'warning' | 'danger' | 'promo'
    title?: string
    message: string
    dismissible?: boolean
    actionText?: string
  }>(),
  {
    variant: 'info',
    title: undefined,
    dismissible: false,
    actionText: undefined,
  },
)

const emit = defineEmits<{
  (e: 'dismiss'): void
  (e: 'action'): void
}>()

const iconName = computed<IconName>(() => {
  switch (props.variant) {
    case 'success':
      return 'check-circle'
    case 'warning':
      return 'alert-triangle'
    case 'danger':
      return 'x-circle'
    case 'promo':
      return 'zap'
    case 'info':
    default:
      return 'info'
  }
})
</script>

<template>
  <div
    class="alert-banner"
    :class="`alert-banner--${props.variant}`"
    :role="props.variant === 'danger' || props.variant === 'warning' ? 'alert' : 'status'"
  >
    <BaseIcon :name="iconName" :size="20" class="alert-banner__icon" />
    <div class="alert-banner__content">
      <strong v-if="props.title" class="alert-banner__title">{{ props.title }}</strong>
      <p class="alert-banner__message">{{ props.message }}</p>
    </div>
    <div class="alert-banner__actions">
      <BaseButton
        v-if="props.actionText"
        :variant="props.variant === 'promo' ? 'accent' : 'outline'"
        size="sm"
        @click="emit('action')"
      >
        {{ props.actionText }}
      </BaseButton>
      <button
        v-if="props.dismissible"
        type="button"
        class="alert-banner__dismiss"
        aria-label="Bildirimi kapat"
        @click="emit('dismiss')"
      >
        <BaseIcon name="x" :size="16" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.alert-banner {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  width: 100%;
}

.alert-banner--info {
  background-color: var(--color-info-soft);
  border-color: #b8e0f5;
  color: var(--color-info);
}

.alert-banner--success {
  background-color: var(--color-success-soft);
  border-color: #b7e2c9;
  color: var(--color-success);
}

.alert-banner--warning {
  background-color: var(--color-warning-soft);
  border-color: #f6d4a0;
  color: var(--color-warning);
}

.alert-banner--danger {
  background-color: var(--color-danger-soft);
  border-color: #f5bcbc;
  color: var(--color-danger);
}

.alert-banner--promo {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-white);
}

.alert-banner__icon {
  flex-shrink: 0;
}

.alert-banner__content {
  flex: 1;
  min-width: 0;
}

.alert-banner__title {
  display: block;
  font-size: var(--text-sm);
  font-weight: 700;
  margin-bottom: 2px;
}

.alert-banner__message {
  margin: 0;
  font-size: var(--text-sm);
  line-height: 1.4;
}

.alert-banner__actions {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}

.alert-banner__dismiss {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: none;
  background: transparent;
  color: currentColor;
  border-radius: var(--radius-full);
  cursor: pointer;
  opacity: 0.75;
}

.alert-banner__dismiss:hover {
  opacity: 1;
  background-color: rgba(0, 0, 0, 0.06);
}
</style>
