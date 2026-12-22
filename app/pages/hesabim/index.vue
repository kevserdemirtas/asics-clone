<script setup lang="ts">
definePageMeta({
  layout: 'account',
  middleware: ['auth']
})

useHead({ title: 'Hesabım | ASICS Türkiye' })

const authStore = useAuthStore()
const favoritesStore = useFavoritesStore()
const cartStore = useCartStore()
</script>

<template>
  <section class="account-overview">
    <h1 class="page-title">Hesabım</h1>
    <p class="page-subtitle">
      Hoş geldin, <strong>{{ authStore.user?.displayName || authStore.user?.email || 'Üye' }}</strong>
    </p>

    <div class="stats-grid">
      <NuxtLink to="/hesabim/siparislerim" class="stat-card">
        <span class="stat-label">Siparişlerim</span>
        <span class="stat-value">Görüntüle →</span>
      </NuxtLink>

      <NuxtLink to="/hesabim/adreslerim" class="stat-card">
        <span class="stat-label">Kayıtlı Adreslerim</span>
        <span class="stat-value">Yönet →</span>
      </NuxtLink>

      <NuxtLink to="/favoriler" class="stat-card">
        <span class="stat-label">Favorilerim</span>
        <span class="stat-value">{{ favoritesStore.items?.length ?? 0 }} Ürün</span>
      </NuxtLink>

      <NuxtLink to="/sepet" class="stat-card">
        <span class="stat-label">Sepetim</span>
        <span class="stat-value">{{ cartStore.totalItems ?? 0 }} Ürün</span>
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.account-overview { display: flex; flex-direction: column; gap: 1rem; }
.page-title { font-size: 1.75rem; font-weight: 700; margin: 0; }
.page-subtitle { color: #4b5563; margin: 0 0 1rem; }
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}
.stat-card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.25rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  text-decoration: none;
  color: inherit;
  background: #fff;
  transition: border-color 0.2s, transform 0.2s;
}
.stat-card:hover { border-color: #001e62; transform: translateY(-2px); }
.stat-label { font-size: 0.9rem; color: #6b7280; }
.stat-value { font-size: 1.15rem; font-weight: 600; color: #001e62; }
</style>