<script setup lang="ts">
useSeoMeta({
  title: 'Gizlilik Politikası | ASICS Türkiye',
  description: 'Kişisel verilerin korunması ve gizlilik ilkelerimiz.',
})
</script>

<template>
  <main class="info-page">
    <h1>Gizlilik Politikası</h1>
    <p>
      Bu uygulama Web Programlama dersi kapsamında geliştirilmiş bir eğitim projesidir.
      Gerçek ticari veri toplanmaz ve üçüncü taraflarla paylaşılmaz.
    </p>
    <h2>Veri Kullanımı</h2>
    <p>
      Kimlik doğrulama ve kullanıcıya özel veriler (sepet, favoriler, adresler, siparişler)
      Firebase Authentication ve Cloud Firestore üzerinde yalnızca ilgili kullanıcının erişebileceği
      güvenlik kurallarıyla saklanır.
    </p>
  </main>
</template>

<style scoped>
.info-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 2rem 1rem;
  line-height: 1.6;
}
h1, h2 {
  color: #001e62;
  margin-top: 1.25rem;
}
</style>

