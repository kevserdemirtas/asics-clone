<script setup lang="ts">
import { collection, getDocs, query, where } from 'firebase/firestore'
import { ref, watch } from 'vue'
import type { Order } from '~~/types'
import { useAuth } from '~/composables/useAuth'
import { useToast } from '~/composables/useToast'
import { getFirebaseErrorMessage } from '~/utils/firebaseErrors'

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
const loading = ref(true)
const loadError = ref('')
const nuxtApp = useNuxtApp()
const auth = useAuth()
const toast = useToast()

function isOrderRecord(value: unknown): value is Pick<Order, 'orderNumber' | 'status' | 'totalAmount' | 'createdAt' | 'items'> {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Record<string, unknown>
  return typeof data.orderNumber === 'string'
    && typeof data.status === 'string'
    && typeof data.totalAmount === 'number'
    && typeof data.createdAt === 'string'
    && Array.isArray(data.items)
}

async function loadOrders(userId: string | null): Promise<void> {
  orders.value = []
  loadError.value = ''
  if (!userId) {
    loading.value = false
    return
  }

  const db = import.meta.client ? nuxtApp.$firebase?.db : null
  if (!db) {
    console.error('[siparislerim] Firestore başlatılamadığı için siparişler yüklenemedi.')
    loadError.value = 'Siparişler şu anda yüklenemiyor.'
    loading.value = false
    return
  }

  loading.value = true
  try {
    const ordersQuery = query(collection(db, 'orders'), where('userId', '==', userId))
    const snapshot = await getDocs(ordersQuery)
    if (auth.userId.value !== userId) return

    orders.value = snapshot.docs.flatMap((orderDocument) => {
      const data: unknown = orderDocument.data()
      if (!isOrderRecord(data)) {
        console.error(`[siparislerim] Geçersiz sipariş belgesi atlandı: ${orderDocument.id}`)
        return []
      }

      const createdAt = new Date(data.createdAt)
      if (Number.isNaN(createdAt.getTime())) {
        console.error(`[siparislerim] Geçersiz sipariş tarihi atlandı: ${orderDocument.id}`)
        return []
      }

      return [{
        id: data.orderNumber || orderDocument.id,
        date: new Intl.DateTimeFormat('tr-TR').format(createdAt),
        status: data.status,
        total: data.totalAmount,
        itemCount: data.items.length,
        sortTime: createdAt.getTime(),
      }]
    }).sort((a, b) => b.sortTime - a.sortTime)
      .map(({ sortTime: _sortTime, ...order }) => order)
  } catch (err) {
    console.error('[siparislerim] Firestore sipariş okuma hatası:', err)
    loadError.value = getFirebaseErrorMessage(err, 'Siparişler yüklenirken bir hata oluştu.')
    toast.error(loadError.value)
  } finally {
    loading.value = false
  }
}

watch(
  () => auth.userId.value,
  (userId) => void loadOrders(userId),
  { immediate: true },
)
</script>

<template>
  <section class="orders-page">
    <h1 class="page-title">Siparişlerim</h1>

    <div v-if="loading" class="empty-box" role="status">
      <p>Siparişler yükleniyor…</p>
    </div>

    <div v-else-if="loadError" class="empty-box" role="alert">
      <p>{{ loadError }}</p>
    </div>

    <div v-else-if="orders.length === 0" class="empty-box">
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