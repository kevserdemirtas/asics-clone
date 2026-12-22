import { onScopeDispose, ref, watch } from 'vue'
import type { Ref } from 'vue'

export function useDebounce<T>(source: Ref<T>, delayMs = 300): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | null = null

  function clearTimer(): void {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  watch(source, (nextValue) => {
    clearTimer()
    timer = setTimeout(() => {
      debounced.value = nextValue
      timer = null
    }, delayMs)
  })

  onScopeDispose(clearTimer)

  return debounced
}

export function useDebounceFn<Args extends readonly unknown[]>(
  fn: (...args: Args) => void,
  delayMs = 300,
): { run: (...args: Args) => void; cancel: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null

  function cancel(): void {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  function run(...args: Args): void {
    cancel()
    timer = setTimeout(() => {
      fn(...args)
      timer = null
    }, delayMs)
  }

  onScopeDispose(cancel)

  return { run, cancel }
}
