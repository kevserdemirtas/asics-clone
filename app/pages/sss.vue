<script setup lang="ts">
useSeoMeta({
  title: 'SSS / Yardım | ASICS Türkiye',
  description: 'Sipariş, kargo, iade ve üyelik hakkında sıkça sorulan sorular.',
})

interface FaqItem {
  question: string
  answer: string
}

const faqs: FaqItem[] = [
  {
    question: 'Siparişim kaç iş günü içinde kargoya verilir?',
    answer: 'Hafta içi 15:00’e kadar verilen siparişler aynı gün, sonrasında verilenler bir sonraki iş günü kargoya teslim edilir.',
  },
  {
    question: 'İade ve değişim süresi kaç gündür?',
    answer: 'Ürünü teslim aldığınız tarihten itibaren 30 gün içinde kullanılmamış ve orijinal ambalajında olmak şartıyla ücretsiz iade edebilirsiniz.',
  },
  {
    question: 'Ödeme seçenekleri nelerdir?',
    answer: 'Bu eğitim projesinde ödeme adımları simüle edilmektedir; gerçek bir kredi kartı veya banka çekimi yapılmaz.',
  },
  {
    question: 'Sipariş durumumu nasıl takip edebilirim?',
    answer: 'Hesabım > Siparişlerim sayfasından geçmiş ve aktif siparişlerinizin durumunu görüntüleyebilirsiniz.',
  },
]
</script>

<template>
  <main class="info-page">
    <h1>Sıkça Sorulan Sorular</h1>
    <div class="faq-list">
      <article v-for="(item, index) in faqs" :key="index" class="faq-item">
        <h2>{{ item.question }}</h2>
        <p>{{ item.answer }}</p>
      </article>
    </div>
  </main>
</template>

<style scoped>
.info-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1rem;
}
.faq-list {
  display: grid;
  gap: 1rem;
  margin-top: 1.5rem;
}
.faq-item {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1.25rem;
  background: #fff;
}
.faq-item h2 {
  font-size: 1.1rem;
  color: #001e62;
  margin-bottom: 0.5rem;
}
</style>
