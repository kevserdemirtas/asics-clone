<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import type { IconName } from '~/components/atoms/BaseIcon.vue'
import type { ToastType } from '~/stores/ui'

const { toasts, dismiss } = useToast()

function getToastIcon(type: ToastType): IconName {
  switch (type) {
    case 'success':
      return 'check-circle'
    case 'error':
      return 'x-circle'
    case 'warning':
      return 'alert-triangle'
    case 'info':
    default:
      return 'info'
  }
}
</script>

<template>
  <Teleport to="body">
    <div class="toast-container" aria-live="polite" aria-atomic="true">
      <TransitionGroup name="toast-slide">
        <div
          v-for="item in toasts"
          :key="item.id"
          class="toast-item"
          :class="`toast-item--${item.type}`"
          role="status"
        >
          <BaseIcon :name="getToastIcon(item.type)" :size="18" class="toast-item__icon" />
          <div class="toast-item__body">
            <strong v-if="item.title" class="toast-item__title">{{ item.title }}</strong>
            <span class="toast-item__message">{{ item.message }}</span>
          </div>
          <button
            type="button"
            class="toast-item__close"
            aria-label="Bildirimi kapat"
            @click="dismiss(item.id)"
          >
            <BaseIcon name="x" :size="15" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-container {
  position: fixed;
  right: var(--space-4);
  bottom: var(--space-4);
  z-index: 1200;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: min(380px, calc(100vw - 32px));
  pointer-events: none;
}

.toast-item {
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background-color: var(--color-primary);
  color: var(--color-white);
  box-shadow: var(--shadow-lg);
  border-left: 4px solid var(--color-accent);
}

.toast-item--success {
  border-left-color: #22c55e;
}

.toast-item--error {
  background-color: #7f1d1d;
  border-left-color: #ef4444;
}

.toast-item--warning {
  background-color: #78350f;
  border-left-color: #f59e0b;
}

.toast-item--info {
  border-left-color: #38bdf8;
}

.toast-item__icon {
  margin-top: 2px;
  flex-shrink: 0;
}

.toast-item__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.toast-item__title {
  font-size: var(--text-sm);
  font-weight: 700;
}

.toast-item__message {
  font-size: var(--text-sm);
  line-height: 1.4;
}

.toast-item__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  margin: -2px -6px 0 0;
  border: none;
  border-radius: var(--radius-full);
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  cursor: pointer;
}

.toast-item__close:hover {
  color: var(--color-white);
  background-color: rgba(255, 255, 255, 0.14);
}

.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: all 0.22s ease;
}

.toast-slide-enter-from {
  opacity: 0;
  transform: translateY(12px) scale(0.97);
}

.toast-slide-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
</style>
