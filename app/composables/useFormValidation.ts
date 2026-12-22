import { computed, reactive } from 'vue'

export type ValidationRule<TValues, TKey extends keyof TValues> = (
  value: TValues[TKey],
  values: TValues,
) => string | null

export type ValidationSchema<TValues> = {
  [K in keyof TValues]?: Array<ValidationRule<TValues, K>>
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const TR_PHONE_REGEX = /^(\+90|0)?5\d{9}$/

export const validators = {
  required(message = 'Bu alan zorunludur.'): (value: unknown) => string | null {
    return (value: unknown) => {
      if (value === null || value === undefined) return message
      if (typeof value === 'string' && value.trim().length === 0) return message
      if (Array.isArray(value) && value.length === 0) return message
      return null
    }
  },
  email(message = 'Geçerli bir e-posta adresi girin.'): (value: string) => string | null {
    return (value: string) => {
      const trimmed = value.trim()
      if (!trimmed) return null
      return EMAIL_REGEX.test(trimmed) ? null : message
    }
  },
  minLength(min: number, message?: string): (value: string) => string | null {
    return (value: string) => {
      if (!value) return null
      return value.trim().length >= min ? null : (message ?? `En az ${min} karakter olmalıdır.`)
    }
  },
  maxLength(max: number, message?: string): (value: string) => string | null {
    return (value: string) => {
      return value.length <= max ? null : (message ?? `En fazla ${max} karakter olabilir.`)
    }
  },
  turkishPhone(message = 'Geçerli bir cep telefonu numarası girin (05XX...).'): (value: string) => string | null {
    return (value: string) => {
      const cleaned = value.replace(/[\s()-]/g, '')
      if (!cleaned) return null
      return TR_PHONE_REGEX.test(cleaned) ? null : message
    }
  },
  matchesField<TValues extends Record<string, unknown>>(
    targetKey: keyof TValues,
    message = 'Alanlar birbiriyle eşleşmiyor.',
  ): (value: unknown, values: TValues) => string | null {
    return (value: unknown, values: TValues) => {
      return value === values[targetKey] ? null : message
    }
  },
}

export function useFormValidation<TValues extends Record<string, unknown>>(
  values: TValues,
  schema: ValidationSchema<TValues>,
) {
  const errors = reactive<Partial<Record<keyof TValues, string>>>({}) as Partial<
    Record<keyof TValues, string>
  >
  const touched = reactive<Partial<Record<keyof TValues, boolean>>>({}) as Partial<
    Record<keyof TValues, boolean>
  >

  function validateField<K extends keyof TValues>(field: K): boolean {
    const rules = schema[field]
    touched[field] = true

    if (!rules || rules.length === 0) {
      delete errors[field]
      return true
    }

    const fieldValue = values[field]
    for (const rule of rules) {
      const result = rule(fieldValue, values)
      if (result) {
        errors[field] = result
        return false
      }
    }

    delete errors[field]
    return true
  }

  function validateAll(): boolean {
    let valid = true
    const keys = Object.keys(schema) as Array<keyof TValues>
    for (const key of keys) {
      const fieldValid = validateField(key)
      if (!fieldValid) valid = false
    }
    return valid
  }

  function setFieldError<K extends keyof TValues>(field: K, message: string | undefined): void {
    if (!message) {
      delete errors[field]
    } else {
      errors[field] = message
    }
  }

  function resetValidation(): void {
    const errorKeys = Object.keys(errors) as Array<keyof TValues>
    for (const key of errorKeys) {
      delete errors[key]
    }
    const touchedKeys = Object.keys(touched) as Array<keyof TValues>
    for (const key of touchedKeys) {
      delete touched[key]
    }
  }

  const isValid = computed(() => Object.keys(errors).length === 0)

  function getError<K extends keyof TValues>(field: K): string | undefined {
    return touched[field] ? errors[field] : undefined
  }

  return {
    errors,
    touched,
    isValid,
    validateField,
    validateAll,
    setFieldError,
    resetValidation,
    getError,
  }
}
