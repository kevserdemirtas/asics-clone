<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation, validators } from '~/composables/useFormValidation'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import FormField from '~/components/molecules/FormField.vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    initialMode?: 'login' | 'register'
  }>(),
  {
    initialMode: 'login',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}>()

const auth = useAuth()
const mode = ref<'login' | 'register'>(props.initialMode)

const loginForm = reactive({
  email: '',
  password: '',
})

const registerForm = reactive({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
})

const loginValidation = useFormValidation(loginForm, {
  email: [validators.required(), validators.email()],
  password: [validators.required(), validators.minLength(6)],
})

const registerValidation = useFormValidation(registerForm, {
  firstName: [validators.required('Ad alanı zorunludur.')],
  lastName: [validators.required('Soyad alanı zorunludur.')],
  email: [validators.required(), validators.email()],
  password: [validators.required(), validators.minLength(6)],
})

function close(): void {
  emit('update:modelValue', false)
}

async function handleLogin(): Promise<void> {
  if (!loginValidation.validateAll()) return
  const ok = await auth.login(loginForm.email, loginForm.password)
  if (ok) {
    emit('success')
    close()
  }
}

async function handleRegister(): Promise<void> {
  if (!registerValidation.validateAll()) return
  const ok = await auth.register(registerForm)
  if (ok) {
    emit('success')
    close()
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div
        v-if="props.modelValue"
        class="auth-modal__backdrop"
        role="presentation"
        @click.self="close"
      >
        <div class="auth-modal" role="dialog" aria-modal="true" aria-label="Hesap girişi">
          <div class="auth-modal__header">
            <h2 class="auth-modal__title">
              {{ mode === 'login' ? 'OneASICS Giriş' : 'Hesap Oluştur' }}
            </h2>
            <BaseButton variant="ghost" size="sm" icon-only aria-label="Kapat" @click="close">
              <BaseIcon name="x" :size="20" />
            </BaseButton>
          </div>

          <div class="auth-modal__tabs" role="tablist">
            <button
              type="button"
              role="tab"
              :aria-selected="mode === 'login'"
              class="auth-modal__tab"
              :class="{ 'auth-modal__tab--active': mode === 'login' }"
              @click="mode = 'login'"
            >
              Giriş Yap
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="mode === 'register'"
              class="auth-modal__tab"
              :class="{ 'auth-modal__tab--active': mode === 'register' }"
              @click="mode = 'register'"
            >
              Kayıt Ol
            </button>
          </div>

          <form v-if="mode === 'login'" class="auth-modal__form" @submit.prevent="handleLogin">
            <FormField
              label="E-posta"
              for-id="modal-login-email"
              required
              :error="loginValidation.getError('email')"
            >
              <BaseInput
                id="modal-login-email"
                v-model="loginForm.email"
                type="email"
                placeholder="ornek@eposta.com"
                :invalid="Boolean(loginValidation.getError('email'))"
                @blur="loginValidation.validateField('email')"
              />
            </FormField>

            <FormField
              label="Şifre"
              for-id="modal-login-password"
              required
              :error="loginValidation.getError('password')"
            >
              <BaseInput
                id="modal-login-password"
                v-model="loginForm.password"
                type="password"
                placeholder="En az 6 karakter"
                :invalid="Boolean(loginValidation.getError('password'))"
                @blur="loginValidation.validateField('password')"
              />
            </FormField>

            <BaseButton type="submit" variant="primary" size="lg" block :loading="auth.loading.value">
              Giriş Yap
            </BaseButton>
          </form>

          <form v-else class="auth-modal__form" @submit.prevent="handleRegister">
            <div class="auth-modal__row">
              <FormField
                label="Ad"
                for-id="modal-reg-first"
                required
                :error="registerValidation.getError('firstName')"
              >
                <BaseInput
                  id="modal-reg-first"
                  v-model="registerForm.firstName"
                  placeholder="Adınız"
                  :invalid="Boolean(registerValidation.getError('firstName'))"
                  @blur="registerValidation.validateField('firstName')"
                />
              </FormField>
              <FormField
                label="Soyad"
                for-id="modal-reg-last"
                required
                :error="registerValidation.getError('lastName')"
              >
                <BaseInput
                  id="modal-reg-last"
                  v-model="registerForm.lastName"
                  placeholder="Soyadınız"
                  :invalid="Boolean(registerValidation.getError('lastName'))"
                  @blur="registerValidation.validateField('lastName')"
                />
              </FormField>
            </div>

            <FormField
              label="E-posta"
              for-id="modal-reg-email"
              required
              :error="registerValidation.getError('email')"
            >
              <BaseInput
                id="modal-reg-email"
                v-model="registerForm.email"
                type="email"
                placeholder="ornek@eposta.com"
                :invalid="Boolean(registerValidation.getError('email'))"
                @blur="registerValidation.validateField('email')"
              />
            </FormField>

            <FormField
              label="Şifre"
              for-id="modal-reg-password"
              required
              :error="registerValidation.getError('password')"
            >
              <BaseInput
                id="modal-reg-password"
                v-model="registerForm.password"
                type="password"
                placeholder="En az 6 karakter"
                :invalid="Boolean(registerValidation.getError('password'))"
                @blur="registerValidation.validateField('password')"
              />
            </FormField>

            <BaseButton type="submit" variant="primary" size="lg" block :loading="auth.loading.value">
              Ücretsiz Kayıt Ol
            </BaseButton>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.auth-modal__backdrop {
  position: fixed;
  inset: 0;
  z-index: 1150;
  background-color: rgba(11, 22, 51, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
}

.auth-modal {
  width: min(460px, 100%);
  background-color: var(--color-white);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-lg);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.auth-modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.auth-modal__title {
  margin: 0;
  font-size: var(--text-xl);
  font-weight: 800;
  color: var(--color-primary);
}

.auth-modal__tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1.5px solid var(--color-border);
}

.auth-modal__tab {
  padding: var(--space-3);
  border: none;
  border-bottom: 2px solid transparent;
  margin-bottom: -1.5px;
  background: transparent;
  font-size: var(--text-sm);
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-text-muted);
  cursor: pointer;
}

.auth-modal__tab--active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
}

.auth-modal__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.auth-modal__row {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.2s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@media (min-width: 480px) {
  .auth-modal__row {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
