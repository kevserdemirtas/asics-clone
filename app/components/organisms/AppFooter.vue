<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from '~/composables/useToast'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseDivider from '~/components/atoms/BaseDivider.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'

const toast = useToast()
const newsletterEmail = ref('')

const footerColumns = [
  {
    title: 'Koleksiyonlar',
    links: [
      { label: 'Yol Koşu Ayakkabıları', to: '/urunler?category=yol-kosu-ayakkabilari' },
      { label: 'Patika & Trail', to: '/urunler?category=patika-trail-kosusu' },
      { label: 'Yarış & Karbon Plakalı', to: '/urunler?category=yaris-karbon-plakali' },
      { label: 'Tenis & Kort Sporları', to: '/urunler?category=tenis-kort-sporlari' },
      { label: 'Sportstyle & Günlük', to: '/urunler?category=sportstyle-gunluk' },
    ],
  },
  {
    title: 'Müşteri Hizmetleri',
    links: [
      { label: 'Sipariş Takibi', to: '/hesabim/siparislerim' },
      { label: 'Adreslerim', to: '/hesabim/adreslerim' },
      { label: 'Ürün Arama', to: '/arama' },
      { label: 'Favorilerim', to: '/favoriler' },
      { label: 'İletişim', to: '/iletisim' },
    ],
  },
  {
    title: 'Kurumsal',
    links: [
      { label: 'Hakkımızda', to: '/hakkimizda' },
      { label: 'Sound Mind, Sound Body', to: '/hakkimizda' },
      { label: 'OneASICS Üyeliği', to: '/kayit' },
      { label: 'Kampanyalar', to: '/kampanyalar' },
      { label: 'İletişim', to: '/iletisim' },
    ],
  },
]

function handleNewsletterSubmit(): void {
  const email = newsletterEmail.value.trim()
  if (!email || !email.includes('@')) {
    toast.warning('Lütfen geçerli bir e-posta adresi girin.')
    return
  }
  toast.success('Bülten aboneliğiniz başarıyla oluşturuldu!')
  newsletterEmail.value = ''
}
</script>

<template>
  <footer class="app-footer">
    <!-- Trust Highlights -->
    <div class="app-footer__trust">
      <div class="app-footer__container app-footer__trust-grid">
        <div class="app-footer__trust-item">
          <BaseIcon name="truck" :size="24" color="#93c5fd" />
          <div>
            <strong>Ücretsiz Kargo</strong>
            <span>2.500 TL üzeri tüm siparişlerde</span>
          </div>
        </div>
        <div class="app-footer__trust-item">
          <BaseIcon name="refresh" :size="24" color="#93c5fd" />
          <div>
            <strong>90 Gün Deneme & İade</strong>
            <span>OneASICS üyelerine özel kolay iade</span>
          </div>
        </div>
        <div class="app-footer__trust-item">
          <BaseIcon name="shield" :size="24" color="#93c5fd" />
          <div>
            <strong>Güvenli Alışveriş</strong>
            <span>256-bit SSL korumalı ödeme altyapısı</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Footer -->
    <div class="app-footer__container app-footer__main">
      <div class="app-footer__brand-col">
        <div class="app-footer__brand">
          <span class="app-footer__logo-mark" aria-hidden="true">a</span>
          <span class="app-footer__logo-text">asics</span>
        </div>
        <p class="app-footer__tagline">
          Sağlıklı bedende sağlıklı zihin. Yeni sezon koşu, patika ve performans ekipmanlarından ilk siz haberdar olun.
        </p>
        <form class="app-footer__newsletter" @submit.prevent="handleNewsletterSubmit">
          <BaseInput
            v-model="newsletterEmail"
            type="email"
            size="sm"
            placeholder="E-posta adresiniz"
            aria-label="Bülten e-posta adresi"
          />
          <BaseButton type="submit" variant="accent" size="sm">
            Abone Ol
          </BaseButton>
        </form>
      </div>

      <div
        v-for="column in footerColumns"
        :key="column.title"
        class="app-footer__col"
      >
        <h3 class="app-footer__col-title">{{ column.title }}</h3>
        <ul class="app-footer__links">
          <li v-for="link in column.links" :key="link.label">
            <NuxtLink :to="link.to" class="app-footer__link">
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>

    <div class="app-footer__container">
      <BaseDivider spacing="none" class="app-footer__divider" />
      <div class="app-footer__bottom">
        <p class="app-footer__copy">
          © {{ new Date().getFullYear() }} ASICS Clone. Tüm hakları saklıdır. Eğitim ve demo amaçlı proje.
        </p>
        <div class="app-footer__legal">
          <span>Gizlilik Politikası</span>
          <span>Kullanım Koşulları</span>
          <span>KVKK</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.app-footer {
  background-color: #0b1633;
  color: #e2e8f0;
  margin-top: auto;
}

.app-footer__container {
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 var(--space-4);
}

.app-footer__trust {
  background-color: var(--color-primary);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.app-footer__trust-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
  padding-top: var(--space-6);
  padding-bottom: var(--space-6);
}

.app-footer__trust-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.app-footer__trust-item strong {
  display: block;
  font-size: var(--text-sm);
  color: var(--color-white);
}

.app-footer__trust-item span {
  display: block;
  font-size: var(--text-xs);
  color: #cbd5e1;
}

.app-footer__main {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-8);
  padding-top: var(--space-10);
  padding-bottom: var(--space-10);
}

.app-footer__brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-white);
}

.app-footer__logo-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50% 50% 50% 10%;
  background-color: var(--color-white);
  color: var(--color-primary);
  font-size: 1.35rem;
  font-weight: 900;
  font-style: italic;
  line-height: 1;
}

.app-footer__logo-text {
  font-size: 1.45rem;
  font-weight: 900;
  letter-spacing: -0.04em;
}

.app-footer__tagline {
  margin: var(--space-3) 0 var(--space-4);
  font-size: var(--text-sm);
  color: #cbd5e1;
  max-width: 340px;
}

.app-footer__newsletter {
  display: flex;
  gap: var(--space-2);
  max-width: 360px;
}

.app-footer__col-title {
  margin: 0 0 var(--space-3);
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-white);
}

.app-footer__links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.app-footer__link {
  color: #cbd5e1;
  text-decoration: none;
  font-size: var(--text-sm);
  transition: color var(--transition-fast);
}

.app-footer__link:hover {
  color: var(--color-white);
}

.app-footer__divider {
  background-color: rgba(255, 255, 255, 0.14);
}

.app-footer__bottom {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-5) 0;
  font-size: var(--text-xs);
  color: #94a3b8;
}

.app-footer__copy {
  margin: 0;
}

.app-footer__legal {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
}

@media (min-width: 640px) {
  .app-footer__trust-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .app-footer__main {
    grid-template-columns: repeat(2, 1fr);
  }
  .app-footer__bottom {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

@media (min-width: 1024px) {
  .app-footer__container {
    padding: 0 var(--space-6);
  }
  .app-footer__main {
    grid-template-columns: 1.5fr 1fr 1fr 1fr;
  }
}
</style>
