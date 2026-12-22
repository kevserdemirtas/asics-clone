<script setup lang="ts">
definePageMeta({
  layout: 'account',
  middleware: ['auth'],
})

useHead({
  title: 'Yorumlarım | ASICS Türkiye',
})

interface UserReview {
  id: string
  productName: string
  rating: number
  comment: string
  date: string
}

const reviews = ref<UserReview[]>([
  {
    id: 'rev-1',
    productName: 'GEL-KAYANO 31 Erkek Koşu Ayakkabısı',
    rating: 5,
    comment: 'Uzun mesafe koşularda bilek desteği ve yastıklaması çok başarılı.',
    date: '2026-12-10',
  },
  {
    id: 'rev-2',
    productName: 'GEL-NIMBUS 26 Unisex Koşu Ayakkabısı',
    rating: 4,
    comment: 'Çok rahat bir taban yapısı var, günlük kullanım için de uygun.',
    date: '2026-12-15',
  },
])

function removeReview(id: string): void {
  reviews.value = reviews.value.filter(r => r.id !== id)
}
</script>

<template>
  <section class="reviews-page">
    <h1>Yorumlarım ve Değerlendirmelerim</h1>

    <p v-if="reviews.length === 0" class="empty">
      Henüz bir ürün değerlendirmeniz bulunmuyor.
    </p>

    <div v-else class="review-list">
      <article v-for="review in reviews" :key="review.id" class="review-card">
        <div class="card-head">
          <h2>{{ review.productName }}</h2>
          <span class="rating">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</span>
        </div>
        <p>{{ review.comment }}</p>
        <div class="card-foot">
          <small>{{ review.date }}</small>
          <button type="button" class="delete-btn" @click="removeReview(review.id)">Sil</button>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.reviews-page {
  display: grid;
  gap: 1.25rem;
}
h1 {
  color: #001e62;
}
.review-list {
  display: grid;
  gap: 1rem;
}
.review-card {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem 1.25rem;
  background: #fff;
}
.card-head,
.card-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
.card-head h2 {
  font-size: 1.05rem;
  margin: 0;
}
.rating {
  color: #f59e0b;
  letter-spacing: 1px;
}
.delete-btn {
  background: transparent;
  border: 1px solid #dc2626;
  color: #dc2626;
  border-radius: 6px;
  padding: 0.25rem 0.75rem;
  cursor: pointer;
}
.empty {
  color: #6b7280;
}
</style>