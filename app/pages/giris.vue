<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation, validators } from '~/composables/useFormValidation'

definePageMeta({
  layout: 'auth',
  middleware: ['guest'],
})

useSeoMeta({
  title: 'Giriş Yap — ASICS Clone',
  description: 'OneASICS hesabınıza giriş yapın, siparişlerinizi ve favorilerinizi yönetin.',
})

const route = useRoute()
const auth = useAuth()
const isForgotMode = ref(false)

const form = reactive({
  email: '',
  password: '',
})

const { validateAll, validateField, getError } = useFormValidation(form, {
  email: [validators.required('E-posta adresi zorunludur.'), validators.email()],
  password: [validators.required('Şifre zorunludur.'), validators.minLength(6)],
})

async function handleSubmit(): Promise<void> {
  if (isForgotMode.value) {
    if (!validateField('email')) return
    const ok = await auth.resetPassword(form.email)
    if (ok) isForgotMode.value = false
    return
  }

  if (!validateAll()) return
  const ok = await auth.login(form.email, form.password)
  if (ok) {
    const redirect = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/hesabim'
    navigateTo(redirect)
  }
}
</script>

<template>
  <section class="auth-card">
    <div class="auth-card__head">
      <h1 class="auth-card__title">
        {{ isForgotMode ? 'Şifre Sıfırlama' : 'Giriş Yap' }}
      </h1>
      <p class="auth-card__subtitle">
        {{
          isForgotMode
            ? 'Kayıtlı e-posta adresinize sıfırlama bağlantısı göndereceğiz.'
            : 'Siparişlerinizi takip etmek ve hızlı ödeme için giriş yapın.'
        }}
      </p>
    </div>

    <AlertBanner v-if="auth.error.value" variant="danger" :message="auth.error.value" />

    <form class="auth-card__form" @submit.prevent="handleSubmit">
      <FormField label="E-posta" for-id="login-email" required :error="getError('email')">
        <BaseInput
          id="login-email"
          v-model="form.email"
          type="email"
          autocomplete="email"
          placeholder="ornek@eposta.com"
          :invalid="Boolean(getError('email'))"
          @blur="validateField('email')"
        />
      </FormField>

      <FormField
        v-if="!isForgotMode"
        label="Şifre"
        for-id="login-password"
        required
        :error="getError('password')"
      >
        <BaseInput
          id="login-password"
          v-model="form.password"
          type="password"
          autocomplete="current-password"
          placeholder="Şifreniz"
          :invalid="Boolean(getError('password'))"
          @blur="validateField('password')"
        />
      </FormField>

      <div class="auth-card__helpers">
        <button
          type="button"
          class="auth-card__text-btn"
          @click="isForgotMode = !isForgotMode"
        >
          {{ isForgotMode ? 'Giriş ekranına dön' : 'Şifremi unuttum' }}
        </button>
      </div>

      <BaseButton type="submit" variant="primary" size="lg" block :loading="auth.loading.value">
        {{ isForgotMode ? 'Sıfırlama Bağlantısı Gönder' : 'Giriş Yap' }}
      </BaseButton>
    </form>

    <BaseDivider label="veya" spacing="sm" />

    <p class="auth-card__footer">
      Henüz hesabınız yok mu?
      <NuxtLink to="/kayit" class="auth-card__link">Ücretsiz Kayıt Ol</NuxtLink>
    </p>
  </section>
</template>

<style scoped>
.auth-card {
  padding: var(--space-8) var(--space-6);
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.auth-card__head {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.auth-card__title {
  margin: 0;
  font-size: var(--text-2xl);
  font-weight: 900;
  text-transform: uppercase;
  color: var(--color-primary);
}

.auth-card__subtitle {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.auth-card__form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.auth-card__helpers {
  display: flex;
  justify-content: flex-end;
  margin-top: -6px;
}

.auth-card__text-btn {
  border: none;
  background: transparent;
  padding: 0;
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--color-accent);
  cursor: pointer;
}

.auth-card__text-btn:hover {
  text-decoration: underline;
}

.auth-card__footer {
  margin: 0;
  text-align: center;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.auth-card__link {
  color: var(--color-primary);
  font-weight: 700;
  text-decoration: none;
}

.auth-card__link:hover {
  text-decoration: underline;
}
</style>
