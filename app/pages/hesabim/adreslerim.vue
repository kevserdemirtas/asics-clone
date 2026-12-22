<script setup lang="ts">
definePageMeta({
  layout: 'account',
  middleware: ['auth']
})

useHead({ title: 'Adreslerim | ASICS Türkiye' })

interface SavedAddress {
  id: string
  title: string
  city: string
  district: string
  detail: string
}

const addresses = ref<SavedAddress[]>([])
const title = ref('')
const city = ref('')
const district = ref('')
const detail = ref('')
const toast = useToast()

function addAddress(): void {
  if (!title.value.trim() || !city.value.trim() || !detail.value.trim()) {
    toast.warning('Lütfen zorunlu adres alanlarını doldurun.')
    return
  }
  addresses.value.push({
    id: crypto.randomUUID(),
    title: title.value.trim(),
    city: city.value.trim(),
    district: district.value.trim(),
    detail: detail.value.trim()
  })
  title.value = ''
  city.value = ''
  district.value = ''
  detail.value = ''
  toast.success('Adres başarıyla eklendi.')
}

function removeAddress(id: string): void {
  addresses.value = addresses.value.filter(a => a.id !== id)
}
</script>

<template>
  <section class="addresses-page">
    <h1 class="page-title">Adreslerim</h1>

    <form class="address-form" @submit.prevent="addAddress">
      <input v-model="title" type="text" placeholder="Adres Başlığı (Ev, İş)" />
      <div class="row">
        <input v-model="city" type="text" placeholder="İl" />
        <input v-model="district" type="text" placeholder="İlçe" />
      </div>
      <textarea v-model="detail" rows="3" placeholder="Açık adresiniz..." />
      <button type="submit" class="btn-primary">Adres Ekle</button>
    </form>

    <div v-if="addresses.length === 0" class="empty-note">
      Henüz kayıtlı adresiniz yok.
    </div>

    <div v-else class="address-list">
      <article v-for="addr in addresses" :key="addr.id" class="address-card">
        <div>
          <strong>{{ addr.title }}</strong>
          <p>{{ addr.detail }}</p>
          <small>{{ addr.district }} / {{ addr.city }}</small>
        </div>
        <button type="button" class="btn-delete" @click="removeAddress(addr.id)">Sil</button>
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