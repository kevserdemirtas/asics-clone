<script setup lang="ts">
useHead({ title: 'Hakkımızda | ASICS Türkiye' })
</script>

<template>
  <main class="about-page">
    <section class="hero">
      <h1>Sağlam Kafa Sağlam Vücutta Bulunur</h1>
      <p>
        ASICS, "Anima Sana In Corpore Sano" felsefesiyle 1949'dan beri koşucular ve tüm sporcular için
        yüksek performanslı ayakkabı, giyim ve ekipman üretmektedir.
      </p>
    </section>

    <section class="values-grid">
      <article class="value-card">
        <h2>GEL™ Teknolojisi</h2>
        <p>Her adımda üstün darbe emilimi ve konfor için geliştirilen imza yastıklama sistemi.</p>
      </article>
      <article class="value-card">
        <h2>Sürdürülebilirlik</h2>
        <p>Geri dönüştürülmüş malzemelerle karbon ayak izini azaltan sorumlu üretim yaklaşımı.</p>
      </article>
      <article class="value-card">
        <h2>Bilimsel Ar-Ge</h2>
        <p>Kobe Spor Bilimleri Enstitüsü'nde biyomekanik testlerle doğrulanan tasarımlar.</p>
      </article>
    </section>
  </main>
</template>

<style scoped>
.about-page { max-width: 1100px; margin: 0 auto; padding: 3rem 1.25rem; display: flex; flex-direction: column; gap: 2.5rem; }
.hero { max-width: 720px; }
.hero h1 { font-size: 2.25rem; font-weight: 800; color: #001e62; margin: 0 0 1rem; }
.hero p { font-size: 1.1rem; line-height: 1.7; color: #374151; }
.values-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; }
.value-card { padding: 1.5rem; border: 1px solid #e5e7eb; border-radius: 12px; background: #fff; }
.value-card h2 { font-size: 1.2rem; color: #001e62; margin: 0 0 0.5rem; }
.value-card p { color: #4b5563; line-height: 1.6; margin: 0; }
</style>