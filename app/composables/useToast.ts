import { storeToRefs } from 'pinia'
import { useUiStore } from '~/stores/ui'
import type { ToastType } from '~/stores/ui'

interface ToastOptions {
  title?: string
  duration?: number
}

const activeTimers = new Map<string, ReturnType<typeof setTimeout>>()

export function useToast() {
  const uiStore = useUiStore()
  const { toasts } = storeToRefs(uiStore)

  function show(type: ToastType, message: string, options: ToastOptions = {}): string {
    const duration = options.duration ?? 3500
    const id = uiStore.addToast({
      type,
      message,
      title: options.title,
      duration,
    })

    if (import.meta.client && duration > 0) {
      const timer = setTimeout(() => {
        uiStore.removeToast(id)
        activeTimers.delete(id)
      }, duration)
      activeTimers.set(id, timer)
    }

    return id
  }

  function success(message: string, options?: ToastOptions): string {
    return show('success', message, options)
  }

  function error(message: string, options?: ToastOptions): string {
    return show('error', message, { duration: 4500, ...options })
  }

  function warning(message: string, options?: ToastOptions): string {
    return show('warning', message, options)
  }

  function info(message: string, options?: ToastOptions): string {
    return show('info', message, options)
  }

  function dismiss(id: string): void {
    const timer = activeTimers.get(id)
    if (timer) {
      clearTimeout(timer)
      activeTimers.delete(id)
    }
    uiStore.removeToast(id)
  }

  function clear(): void {
    for (const timer of activeTimers.values()) {
      clearTimeout(timer)
    }
    activeTimers.clear()
    uiStore.clearToasts()
  }

  return {
    toasts,
    show,
    success,
    error,
    warning,
    info,
    dismiss,
    clear,
  }
}
