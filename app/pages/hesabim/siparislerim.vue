<script setup lang="ts">
definePageMeta({
  layout: 'account',
  middleware: ['auth']
})

useHead({ title: 'Siparişlerim | ASICS Türkiye' })

interface OrderSummary {
  id: string
  date: string
  status: string
  total: number
  itemCount: number
}

const orders = ref<OrderSummary[]>([])
</script>

<template>
  <section class="orders-page">
    <h1 class="page-title">Siparişlerim</h1>

    <div v-if="orders.length === 0" class="empty-box">
      <p>Henüz tamamlanmış bir siparişiniz bulunmuyor.</p>
      <NuxtLink to="/urunler" class="cta-link">Alışverişe Başla</NuxtLink>
    </div>

    <div v-else class="orders-list">
      <article v-for="order in orders" :key="order.id" class="order-card">
        <div>
          <strong>Sipariş #{{ order.id }}</strong>
          <p>{{ order.date }} · {{ order.itemCount }} ürün</p>
        </div>
        <div class="order-right">
          <span class="status-badge">{{ order.status }}</span>
          <strong>{{ order.total.toLocaleString('tr-TR') }} TL</strong>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.orders-page { display: flex; flex-direction: column; gap: 1.25rem; }
.page-title { font-size: 1.75rem; font-weight: 700; margin: 0; }
.empty-box {
  padding: 2.5rem;
  border: 1px dashed #d1d5db;
  border-radius: 12px;
  text-align: center;
  color: #4b5563;
}
.cta-link {
  display: inline-block;
  margin-top: 1rem;
  padding: 0.7rem 1.5rem;
  background: #001e62;
  color: #fff;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
}
.orders-list { display: flex; flex-direction: column; gap: 1rem; }
.order-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}
.order-right { display: flex; align-items: center; gap: 1rem; }
.status-badge {
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  background: #e0e7ff;
  color: #001e62;
  font-size: 0.85rem;
  font-weight: 600;
}
</style>