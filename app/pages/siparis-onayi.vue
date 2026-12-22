<script setup lang="ts">
definePageMeta({
  layout: 'checkout',
})

useHead({
  title: 'Sipariş Onayı | ASICS Türkiye',
})

const route = useRoute()
const orderCode = computed(() => {
  const code = route.query.siparisNo
  return typeof code === 'string' && code.length > 0 ? code : 'ASC-2026-001042'
})
</script>

<template>
  <main class="confirm-page">
    <div class="badge">✓</div>
    <h1>Siparişiniz Alındı</h1>
    <p>
      Siparişiniz başarıyla oluşturuldu. Sipariş numaranız:
      <strong>{{ orderCode }}</strong>
    </p>
    <p class="note">
      Bu bir eğitim projesidir; gerçek ödeme ve kargo işlemi yapılmamıştır.
    </p>
    <div class="actions">
      <NuxtLink to="/hesabim/siparislerim" class="btn-primary">Siparişlerimi Görüntüle</NuxtLink>
      <NuxtLink to="/" class="btn-secondary">Alışverişe Devam Et</NuxtLink>
    </div>
  </main>
</template>

<style scoped>
.confirm-page {
  max-width: 600px;
  margin: 3rem auto;
  padding: 2.5rem 1.5rem;
  text-align: center;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  background: #fff;
}
.badge {
  width: 56px;
  height: 56px;
  margin: 0 auto 1rem;
  border-radius: 999px;
  background: #10b981;
  color: #fff;
  font-size: 2rem;
  display: grid;
  place-items: center;
}
h1 {
  color: #001e62;
  margin-bottom: 0.75rem;
}
.note {
  color: #6b7280;
  font-size: 0.9rem;
  margin-top: 0.75rem;
}
.actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-top: 1.5rem;
}
.btn-primary,
.btn-secondary {
  padding: 0.75rem 1.25rem;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
}
.btn-primary {
  background: #001e62;
  color: #fff;
}
.btn-secondary {
  border: 1px solid #001e62;
  color: #001e62;
}
</style>