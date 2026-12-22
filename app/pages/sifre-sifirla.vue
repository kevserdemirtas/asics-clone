<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: ['guest'],
})

useSeoMeta({
  title: 'Şifre Sıfırlama | ASICS Türkiye',
  description: 'Hesabınızın şifresini sıfırlamak için e-posta adresinizi girin.',
})

const email = ref('')
const submitted = ref(false)
const errorMessage = ref('')

function handleSubmit(): void {
  const value = email.value.trim()
  if (!value || !value.includes('@')) {
    errorMessage.value = 'Lütfen geçerli bir e-posta adresi girin.'
    return
  }
  errorMessage.value = ''
  submitted.value = true
}
</script>

<template>
  <main class="auth-page">
    <h1>Şifre Sıfırlama</h1>
    <p v-if="!submitted" class="desc">
      Kayıtlı e-posta adresinizi girin; şifre sıfırlama bağlantısı gönderilecektir.
    </p>

    <form v-if="!submitted" class="form" novalidate @submit.prevent="handleSubmit">
      <label for="reset-email">E-posta</label>
      <input
        id="reset-email"
        v-model="email"
        type="email"
        placeholder="ornek@eposta.com"
        required
      >
      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
      <button type="submit" class="btn">Sıfırlama Bağlantısı Gönder</button>
    </form>

    <div v-else class="success">
      <p>
        <strong>{{ email }}</strong> adresine şifre sıfırlama talimatları gönderildi (simülasyon).
      </p>
      <NuxtLink to="/giris" class="link">Giriş Sayfasına Dön</NuxtLink>
    </div>
  </main>
</template>

<style scoped>
.auth-page {
  max-width: 420px;
  margin: 3rem auto;
  padding: 2rem;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #fff;
}
h1 {
  color: #001e62;
  margin-bottom: 0.5rem;
}
.desc {
  color: #4b5563;
  margin-bottom: 1.25rem;
}
.form {
  display: grid;
  gap: 0.75rem;
}
input {
  padding: 0.7rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
}
.error {
  color: #dc2626;
  font-size: 0.9rem;
}
.btn {
  background: #001e62;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.75rem;
  font-weight: 600;
  cursor: pointer;
}
.success {
  display: grid;
  gap: 1rem;
  color: #065f46;
}
.link {
  color: #001e62;
  font-weight: 600;
}
</style>