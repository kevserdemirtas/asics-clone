<script setup lang="ts">
import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query } from 'firebase/firestore'
import { ref, watch } from 'vue'
import type { Address, AddressType } from '~~/types'
import { useAuth } from '~/composables/useAuth'
import { getFirebaseErrorMessage } from '~/utils/firebaseErrors'

definePageMeta({
  layout: 'account',
  middleware: ['auth']
})

useHead({ title: 'Adreslerim | ASICS Türkiye' })

const nuxtApp = useNuxtApp()
const auth = useAuth()
const addresses = ref<Address[]>([])
const title = ref('')
const city = ref('')
const district = ref('')
const detail = ref('')
const toast = useToast()
const loading = ref(true)
const saving = ref(false)
const deleting = ref(false)

function isAddressType(value: unknown): value is AddressType {
  return value === 'home' || value === 'work' || value === 'other'
}

function parseAddress(id: string, value: unknown): Address | null {
  if (typeof value !== 'object' || value === null) return null

  const data = value as Record<string, unknown>
  const stringFields = [
    'userId', 'title', 'fullName', 'phone', 'country', 'city', 'district',
    'neighborhood', 'streetAddress', 'postalCode', 'createdAt', 'updatedAt',
  ] as const

  if (
    !stringFields.every((field) => typeof data[field] === 'string') ||
    !isAddressType(data.type) ||
    typeof data.isDefault !== 'boolean'
  ) {
    return null
  }

  return {
    id,
    userId: data.userId as string,
    title: data.title as string,
    type: data.type,
    fullName: data.fullName as string,
    phone: data.phone as string,
    country: data.country as string,
    city: data.city as string,
    district: data.district as string,
    neighborhood: data.neighborhood as string,
    streetAddress: data.streetAddress as string,
    postalCode: data.postalCode as string,
    isDefault: data.isDefault,
    createdAt: data.createdAt as string,
    updatedAt: data.updatedAt as string,
  }
}

async function loadAddresses(userId: string): Promise<void> {
  const db = import.meta.client ? nuxtApp.$firebase?.db : null
  if (!db) {
    console.error('[adreslerim] Firestore başlatılamadığı için adresler yüklenemedi.')
    toast.error('Adresler yüklenemedi. Firebase bağlantınızı kontrol edin.')
    loading.value = false
    return
  }

  loading.value = true
  try {
    const addressCollection = collection(db, 'users', userId, 'addresses')
    const snapshot = await getDocs(query(addressCollection, orderBy('createdAt', 'desc')))
    if (auth.userId.value !== userId) return

    addresses.value = snapshot.docs.flatMap((addressDocument) => {
      const address = parseAddress(addressDocument.id, addressDocument.data())
      if (!address) {
        console.error(`[adreslerim] Geçersiz adres belgesi atlandı: ${addressDocument.id}`)
        return []
      }
      return [address]
    })
  } catch (err) {
    console.error('[adreslerim] Firestore adres okuma hatası:', err)
    toast.error(getFirebaseErrorMessage(err, 'Adresler yüklenirken bir hata oluştu.'))
  } finally {
    loading.value = false
  }
}

watch(
  () => auth.userId.value,
  (userId) => {
    if (!userId) {
      addresses.value = []
      loading.value = false
      return
    }
    void loadAddresses(userId)
  },
  { immediate: true },
)

async function addAddress(): Promise<void> {
  if (!title.value.trim() || !city.value.trim() || !detail.value.trim()) {
    toast.warning('Lütfen zorunlu adres alanlarını doldurun.')
    return
  }

  const userId = auth.userId.value
  const db = import.meta.client ? nuxtApp.$firebase?.db : null
  if (!userId || !db) {
    toast.error('Adres kaydetmek için hesabınıza ve Firebase bağlantısına ihtiyaç var.')
    return
  }

  const now = new Date().toISOString()
  const user = auth.user.value
  const addressData: Omit<Address, 'id'> = {
    userId,
    title: title.value.trim(),
    type: 'other',
    fullName: user?.displayName ?? '',
    phone: user?.phone ?? '',
    country: 'Türkiye',
    city: city.value.trim(),
    district: district.value.trim(),
    neighborhood: '',
    streetAddress: detail.value.trim(),
    postalCode: '',
    isDefault: addresses.value.length === 0,
    createdAt: now,
    updatedAt: now,
  }

  saving.value = true
  try {
    const addressCollection = collection(db, 'users', userId, 'addresses')
    const savedDocument = await addDoc(addressCollection, addressData)
    addresses.value = [{ ...addressData, id: savedDocument.id }, ...addresses.value]
    title.value = ''
    city.value = ''
    district.value = ''
    detail.value = ''
    toast.success('Adres başarıyla eklendi.')
  } catch (err) {
    console.error('[adreslerim] Firestore adres kaydetme hatası:', err)
    toast.error(getFirebaseErrorMessage(err, 'Adres kaydedilirken bir hata oluştu.'))
  } finally {
    saving.value = false
  }
}

async function removeAddress(id: string): Promise<void> {
  const userId = auth.userId.value
  const db = import.meta.client ? nuxtApp.$firebase?.db : null
  if (!userId || !db) {
    toast.error('Adresi silmek için hesabınıza ve Firebase bağlantısına ihtiyaç var.')
    return
  }

  deleting.value = true
  try {
    await deleteDoc(doc(db, 'users', userId, 'addresses', id))
    addresses.value = addresses.value.filter((address) => address.id !== id)
    toast.success('Adres silindi.')
  } catch (err) {
    console.error('[adreslerim] Firestore adres silme hatası:', err)
    toast.error(getFirebaseErrorMessage(err, 'Adres silinirken bir hata oluştu.'))
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <section class="addresses-page">
    <h1 class="page-title">Adreslerim</h1>

    <form class="address-form" @submit.prevent="addAddress">
      <input v-model="title" type="text" placeholder="Adres Başlığı (Ev, İş)" :disabled="saving" />
      <div class="row">
        <input v-model="city" type="text" placeholder="İl" :disabled="saving" />
        <input v-model="district" type="text" placeholder="İlçe" :disabled="saving" />
      </div>
      <textarea v-model="detail" rows="3" placeholder="Açık adresiniz..." :disabled="saving" />
      <button type="submit" class="btn-primary" :disabled="saving">
        {{ saving ? 'Kaydediliyor…' : 'Adres Ekle' }}
      </button>
    </form>

    <div v-if="loading" class="empty-note" role="status">Adresler yükleniyor…</div>
    <div v-else-if="addresses.length === 0" class="empty-note">
      Henüz kayıtlı adresiniz yok.
    </div>

    <div v-else class="address-list">
      <article v-for="addr in addresses" :key="addr.id" class="address-card">
        <div>
          <strong>{{ addr.title }}</strong>
          <p>{{ addr.streetAddress }}</p>
          <small>{{ addr.district }} / {{ addr.city }}</small>
        </div>
        <button type="button" class="btn-delete" :disabled="deleting" @click="removeAddress(addr.id)">
          {{ deleting ? 'Siliniyor…' : 'Sil' }}
        </button>
      </article>
    </div>
  </section>
</template>

<style scoped>
.addresses-page { display: flex; flex-direction: column; gap: 1.5rem; }
.page-title { font-size: 1.75rem; font-weight: 700; margin: 0; }
.address-form { display: flex; flex-direction: column; gap: 0.75rem; max-width: 520px; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
input, textarea {
  padding: 0.7rem 0.9rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font: inherit;
}
.btn-primary {
  align-self: flex-start;
  padding: 0.7rem 1.5rem;
  background: #001e62;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
.empty-note { color: #6b7280; }
.address-list { display: flex; flex-direction: column; gap: 0.75rem; }
.address-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}
.btn-delete {
  padding: 0.45rem 0.9rem;
  background: #fee2e2;
  color: #b91c1c;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
</style>