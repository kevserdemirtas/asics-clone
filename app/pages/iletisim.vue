<script setup lang="ts">
useHead({ title: 'İletişim | ASICS Türkiye' })

const fullName = ref('')
const email = ref('')
const subject = ref('')
const message = ref('')
const sent = ref(false)
const toast = useToast()

function submitForm(): void {
  if (!fullName.value.trim() || !email.value.trim() || !message.value.trim()) {
    toast.warning('Lütfen tüm zorunlu alanları doldurun.')
    return
  }
  sent.value = true
  toast.success('Mesajınız alındı. En kısa sürede dönüş yapacağız.')
  fullName.value = ''
  email.value = ''
  subject.value = ''
  message.value = ''
}
</script>

<template>
  <main class="contact-page">
    <h1>İletişim</h1>
    <p class="lead">Sorularınız, sipariş desteği veya iş birlikleri için bize ulaşın.</p>

    <div class="contact-grid">
      <form class="contact-form" @submit.prevent="submitForm">
        <input v-model="fullName" type="text" placeholder="Adınız Soyadınız" />
        <input v-model="email" type="email" placeholder="E-posta Adresiniz" />
        <input v-model="subject" type="text" placeholder="Konu (Opsiyonel)" />
        <textarea v-model="message" rows="5" placeholder="Mesajınız..." />
        <button type="submit" class="btn-submit">Gönder</button>
        <p v-if="sent" class="success-msg">Teşekkürler! Mesajınız başarıyla iletildi.</p>
      </form>

      <aside class="info-card">
        <h2>Müşteri Hizmetleri</h2>
        <p><strong>E-posta:</strong> destek@asics-clone.com.tr</p>
        <p><strong>Telefon:</strong> 0850 000 00 00</p>
        <p><strong>Çalışma Saatleri:</strong> Hafta içi 09:00 – 18:00</p>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.contact-page { max-width: 1100px; margin: 0 auto; padding: 3rem 1.25rem; }
h1 { font-size: 2rem; font-weight: 800; color: #001e62; margin: 0 0 0.5rem; }
.lead { color: #4b5563; margin: 0 0 2rem; }
.contact-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; }
@media (max-width: 768px) { .contact-grid { grid-template-columns: 1fr; } }
.contact-form { display: flex; flex-direction: column; gap: 0.9rem; }
input, textarea {
  padding: 0.75rem 0.95rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font: inherit;
}
.btn-submit {
  align-self: flex-start;
  padding: 0.75rem 1.75rem;
  background: #001e62;
  color: #fff;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}
.success-msg { color: #15803d; font-weight: 600; margin: 0; }
.info-card { padding: 1.5rem; border: 1px solid #e5e7eb; border-radius: 12px; height: fit-content; }
.info-card h2 { font-size: 1.2rem; color: #001e62; margin: 0 0 1rem; }
.info-card p { color: #374151; margin: 0.5rem 0; }
</style>