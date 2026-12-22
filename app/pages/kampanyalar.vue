<script setup lang="ts">
import { computed } from 'vue'
import type { Campaign } from '~~/types'
import { useProducts } from '~/composables/useProducts'
import { useToast } from '~/composables/useToast'

useSeoMeta({
  title: 'Kampanyalar ve İndirim Kodları — ASICS Clone',
  description: 'Güncel sezon indirimleri, kupon kodları ve ücretsiz kargo fırsatları.',
})

const toast = useToast()
const { fetchCampaigns } = useProducts()

const { data: campaigns, pending } = await useAsyncData('campaigns-all', async () => {
  try {
    return await fetchCampaigns()
  } catch {
    return [] as Campaign[]
  }
})

const activeCampaigns = computed(() => (campaigns.value ?? []).filter((c) => c.isActive))
const expiredCampaigns = computed(() => (campaigns.value ?? []).filter((c) => !c.isActive))

async function copyCoupon(code: string): Promise<void> {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(code)
    toast.success(`Kupon kodu kopyalandı: ${code}`)
  } catch {
    toast.info(`Kupon kodu: ${code}`)
  }
}

const breadcrumbItems = [
  { label: 'Ana Sayfa', to: '/' },
  { label: 'Kampanyalar' },
]
</script>

<template>
  <div class="campaigns-page">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="campaigns-page__header">
      <h1 class="campaigns-page__title">Kampanyalar & Fırsatlar</h1>
      <p class="campaigns-page__subtitle">
        Aktif indirim kodlarını kopyalayıp sepette uygulayabilirsiniz.
      </p>
    </header>

    <div v-if="pending" class="campaigns-grid">
      <BaseSkeleton v-for="n in 3" :key="n" variant="rect" height="280px" />
    </div>

    <div v-else-if="activeCampaigns.length > 0" class="campaigns-grid">
      <article v-for="camp in activeCampaigns" :key="camp.id" class="campaign-card">
        <BaseImage :src="camp.image" :alt="camp.title" aspect-ratio="16/9" />
        <div class="campaign-card__body">
          <BaseBadge variant="sale" size="sm">{{ camp.badgeText }}</BaseBadge>
          <h2 class="campaign-card__title">{{ camp.title }}</h2>
          <p class="campaign-card__subtitle">{{ camp.subtitle }}</p>
          <p class="campaign-card__desc">{{ camp.description }}</p>

          <div class="campaign-card__actions">
            <BaseButton
              v-if="camp.couponCode"
              variant="outline"
              size="sm"
              @click="copyCoupon(camp.couponCode)"
            >
              Kodu Kopyala: {{ camp.couponCode }}
            </BaseButton>
            <NuxtLink to="/urunler?onSale=true">
              <BaseButton variant="primary" size="sm">Ürünleri Gör</BaseButton>
            </NuxtLink>
          </div>
        </div>
      </article>
    </div>

    <EmptyState
      v-else
      icon="zap"
      title="Aktif kampanya bulunamadı"
      description="Yeni sezon indirimlerini yakında burada görebilirsiniz."
      action-text="Tüm Ürünleri Keşfet"
      @action="navigateTo('/urunler')"
    />

    <section v-if="expiredCampaigns.length > 0" class="campaigns-expired">
      <BaseDivider label="Geçmiş Kampanyalar" spacing="md" />
      <div class="campaigns-expired__list">
        <div v-for="camp in expiredCampaigns" :key="camp.id" class="campaign-expired-card">
          <BaseBadge variant="neutral" size="sm">{{ camp.badgeText }}</BaseBadge>
          <strong>{{ camp.title }}</strong>
          <span>{{ camp.subtitle }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.campaigns-page {
  max-width: 1360px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.campaigns-page__title {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: 900;
  text-transform: uppercase;
  color: var(--color-primary);
}

.campaigns-page__subtitle {
  margin: 4px 0 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.campaigns-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-5);
}

.campaign-card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background-color: var(--color-white);
}

.campaign-card__body {
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
  flex: 1;
}

.campaign-card__title {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: 800;
  color: var(--color-primary);
}

.campaign-card__subtitle {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text);
}

.campaign-card__desc {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.campaign-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: auto;
  padding-top: var(--space-3);
}

.campaigns-expired__list {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-3);
}

.campaign-expired-card {
  padding: var(--space-4);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  opacity: 0.75;
}

@media (min-width: 768px) {
  .campaigns-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .campaigns-page {
    padding: var(--space-6) var(--space-6) var(--space-12);
  }
}
</style>
