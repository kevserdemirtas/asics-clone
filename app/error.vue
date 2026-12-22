<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

const handleError = (): void => {
  clearError({ redirect: '/' })
}
</script>

<template>
  <main class="error-page">
    <p class="error-code">{{ error.statusCode }}</p>
    <h1>{{ error.statusCode === 404 ? 'Sayfa Bulunamadı' : 'Bir Hata Oluştu' }}</h1>
    <p class="error-message">
      {{ error.message || 'Aradığınız sayfa taşınmış veya silinmiş olabilir.' }}
    </p>
    <button type="button" class="back-btn" @click="handleError">
      Ana Sayfaya Dön
    </button>
  </main>
</template>

<style scoped>
.error-page {
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 2rem;
}
.error-code {
  font-size: 4rem;
  font-weight: 800;
  color: #001e62;
  margin: 0;
}
.error-message {
  color: #4b5563;
  margin: 1rem 0 1.5rem;
}
.back-btn {
  background: #001e62;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
  cursor: pointer;
}
</style>