<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation, validators } from '~/composables/useFormValidation'
import { useToast } from '~/composables/useToast'

definePageMeta({
  layout: 'auth',
  middleware: ['guest'],
})

useSeoMeta({
  title: 'Kayıt Ol — ASICS Clone',
  description: 'OneASICS üyeliği oluşturun, ücretsiz kargo ve erken erişim fırsatlarından yararlanın.',
})

const auth = useAuth()
const toast = useToast()
const acceptTerms = ref(false)

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  passwordConfirm: '',
})

const { validateAll, validateField, getError } = useFormValidation(form, {
  firstName: [validators.required('Ad alanı zorunludur.')],
  lastName: [validators.required('Soyad alanı zorunludur.')],
  email: [validators.required('E-posta alanı zorunludur.'), validators.email()],
  phone: [validators.turkishPhone()],
  password: [validators.required('Şifre zorunludur.'), validators.minLength(6)],
  passwordConfirm: [
    validators.required('Şifre tekrarı zorunludur.'),
    validators.matchesField('password', 'Şifreler birbiriyle eşleşmiyor.'),
  ],
})

async function handleRegister(): Promise<void> {
  if (!validateAll()) return
  if (!acceptTerms.value) {
    toast.warning('Devam etmek için üyelik koşullarını onaylamalısınız.')
    return
  }

  const ok = await auth.register({
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
    phone: form.phone,
    password: form.password,
  })
  if (ok) {
    navigateTo('/hesabim')
  }
}
</script>

<template>
  <section class="auth-card">
    <div class="auth-card__head">
      <h1 class="auth-card__title">Kayıt Ol</h1>
      <p class="auth-card__subtitle">
        OneASICS üyesi olun; 90 gün deneme ve özel kampanyalara erişin.
      </p>
    </div>

    <AlertBanner v-if="auth.error.value" variant="danger" :message="auth.error.value" />

    <form class="auth-card__form" @submit.prevent="handleRegister">
      <div class="auth-card__row">
        <FormField label="Ad" for-id="reg-first" required :error="getError('firstName')">
          <BaseInput
            id="reg-first"
            v-model="form.firstName"
            placeholder="Adınız"
            :invalid="Boolean(getError('firstName'))"
            @blur="validateField('firstName')"
          />
        </FormField>
        <FormField label="Soyad" for-id="reg-last" required :error="getError('lastName')">
          <BaseInput
            id="reg-last"
            v-model="form.lastName"
            placeholder="Soyadınız"
            :invalid="Boolean(getError('lastName'))"
            @blur="validateField('lastName')"
          />
        </FormField>
      </div>

      <FormField label="E-posta" for-id="reg-email" required :error="getError('email')">
        <BaseInput
          id="reg-email"
          v-model="form.email"
          type="email"
          autocomplete="email"
          placeholder="ornek@eposta.com"
          :invalid="Boolean(getError('email'))"
          @blur="validateField('email')"
        />
      </FormField>

      <FormField label="Telefon (Opsiyonel)" for-id="reg-phone" :error="getError('phone')">
        <BaseInput
          id="reg-phone"
          v-model="form.phone"
          type="tel"
          placeholder="05XX XXX XX XX"
          :invalid="Boolean(getError('phone'))"
          @blur="validateField('phone')"
        />
      </FormField>

      <FormField label="Şifre" for-id="reg-password" required :error="getError('password')">
        <BaseInput
          id="reg-password"
          v-model="form.password"
          type="password"
          autocomplete="new-password"
          placeholder="En az 6 karakter"
          :invalid="Boolean(getError('password'))"
          @blur="validateField('password')"
        />
      </FormField>

      <FormField label="Şifre Tekrar" for-id="reg-confirm" required :error="getError('passwordConfirm')">
        <BaseInput
          id="reg-confirm"
          v-model="form.passwordConfirm"
          type="password"
          autocomplete="new-password"
          placeholder="Şifrenizi tekrar girin"
          :invalid="Boolean(getError('passwordConfirm'))"
          @blur="validateField('passwordConfirm')"
        />
      </FormField>

      <BaseCheckbox
        id="reg-terms"
        v-model="acceptTerms"
        label="Üyelik koşullarını ve KVKK aydınlatma metnini okudum, onaylıyorum."
      />

      <BaseButton type="submit" variant="primary" size="lg" block :loading="auth.loading.value">
        Hesap Oluştur
      </BaseButton>
    </form>

    <BaseDivider label="veya" spacing="sm" />

    <p class="auth-card__footer">
      Zaten hesabınız var mı?
      <NuxtLink to="/giris" class="auth-card__link">Giriş Yap</NuxtLink>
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

.auth-card__row {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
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

@media (min-width: 480px) {
  .auth-card__row {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
