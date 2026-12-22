<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Banner, Brand, Campaign, Category, Product } from '~~/types'
import { useProducts } from '~/composables/useProducts'

useSeoMeta({
  title: 'ASICS Clone — Koşu, Patika ve Performans Spor Ürünleri',
  description: 'GEL-KAYANO, GEL-NIMBUS, METASPEED ve seçkin spor markalarının koşu ayakkabıları, giyim ve aksesuar koleksiyonlarını keşfedin.',
})

const {
  fetchBanners,
  fetchCategories,
  fetchBrands,
  fetchFeaturedProducts,
  fetchCampaigns,
} = useProducts()

const { data: homeData, pending } = await useAsyncData('home-showcase', async () => {
  try {
    const [banners, categories, brands, featured, saleProducts, campaigns] = await Promise.all([
      fetchBanners(undefined, true),
      fetchCategories(),
      fetchBrands(),
      fetchFeaturedProducts({ limit: 8, type: 'featured' }),
      fetchFeaturedProducts({ limit: 4, type: 'sale' }),
      fetchCampaigns(true),
    ])
    return { banners, categories, brands, featured, saleProducts, campaigns }
  } catch {
    return {
      banners: [] as Banner[],
      categories: [] as Category[],
      brands: [] as Brand[],
      featured: [] as Product[],
      saleProducts: [] as Product[],
      campaigns: [] as Campaign[],
    }
  }
})

const heroBanners = computed(() =>
  (homeData.value?.banners ?? []).filter((b) => b.position === 'hero'),
)
const midBanners = computed(() =>
  (homeData.value?.banners ?? []).filter((b) => b.position === 'mid-page'),
)
const categories = computed(() => homeData.value?.categories ?? [])
const brands = computed(() => (homeData.value?.brands ?? []).slice(0, 8))
const featuredProducts = computed(() => homeData.value?.featured ?? [])
const saleProducts = computed(() => homeData.value?.saleProducts ?? [])
const activeCampaigns = computed(() => (homeData.value?.campaigns ?? []).slice(0, 3))

const quickViewOpen = ref(false)
const quickViewProduct = ref<Product | null>(null)

function openQuickView(product: Product): void {
  quickViewProduct.value = product
  quickViewOpen.value = true
}

function goToCategory(slug: string): void {
  navigateTo(`/kategori/${slug}`)
}
</script>

<template>
  <div class="home-page">
    <!-- Hero Showcase -->
    <HeroCarousel v-if="heroBanners.length > 0" :banners="heroBanners" />

    <section v-else class="home-fallback-hero">
      <div class="home-container home-fallback-hero__inner">
        <BaseBadge variant="sale" size="md">Yeni Sezon</BaseBadge>
        <h1 class="home-fallback-hero__title">Sound Mind, Sound Body</h1>
        <p class="home-fallback-hero__desc">
          Yüksek yastıklamalı yol koşusu, trail ve karbon plakalı yarış ayakkabılarını keşfedin.
        </p>
        <NuxtLink to="/urunler">
          <BaseButton variant="accent" size="lg">
            Koleksiyonu Keşfet
            <BaseIcon name="arrow-right" :size="18" />
          </BaseButton>
        </NuxtLink>
      </div>
    </section>

    <!-- Category Pills -->
    <section v-if="categories.length > 0" class="home-section home-container">
      <div class="home-section__header">
        <h2 class="home-section__title">Kategoriler</h2>
        <NuxtLink to="/urunler" class="home-section__link">
          Tüm Ürünler
          <BaseIcon name="arrow-right" :size="16" />
        </NuxtLink>
      </div>
      <div class="home-pills">
        <CategoryPill
          v-for="cat in categories"
          :key="cat.id"
          :label="cat.name"
          :count="cat.productCount"
          @click="goToCategory(cat.slug)"
        />
      </div>
    </section>

    <!-- Featured Products -->
    <section class="home-section home-container">
      <div class="home-section__header">
        <h2 class="home-section__title">Öne Çıkan Modeller</h2>
        <NuxtLink to="/urunler?isFeatured=true" class="home-section__link">
          Tümünü Gör
          <BaseIcon name="arrow-right" :size="16" />
        </NuxtLink>
      </div>
      <ProductCardGrid
        :products="featuredProducts"
        :loading="pending"
        :columns="4"
        empty-title="Ürünler yüklenemedi"
        empty-description="Katalog API (port 3001) çalıştığında öne çıkan ürünler burada görüntülenir."
        @quick-view="openQuickView"
        @reset-filters="navigateTo('/urunler')"
      />
    </section>

    <!-- Mid-Page Promo Banners -->
    <section v-if="midBanners.length > 0" class="home-section home-container">
      <div class="home-banner-grid">
        <NuxtLink
          v-for="banner in midBanners"
          :key="banner.id"
          :to="banner.ctaLink"
          class="home-promo-card"
          :style="{
            backgroundColor: banner.backgroundColor,
            backgroundImage: `linear-gradient(110deg, rgba(0, 18, 60, 0.85) 0%, rgba(0, 18, 60, 0.35) 100%), url(${banner.imageDesktop})`,
          }"
        >
          <BaseBadge v-if="banner.badgeText" variant="new" size="sm">{{ banner.badgeText }}</BaseBadge>
          <h3>{{ banner.title }}</h3>
          <p>{{ banner.subtitle }}</p>
          <span class="home-promo-card__cta">
            {{ banner.ctaText }}
            <BaseIcon name="arrow-right" :size="15" />
          </span>
        </NuxtLink>
      </div>
    </section>

    <!-- Sale Spotlight -->
    <section v-if="saleProducts.length > 0" class="home-section home-surface">
      <div class="home-container">
        <div class="home-section__header">
          <h2 class="home-section__title">Fırsat Ürünleri</h2>
          <NuxtLink to="/urunler?onSale=true" class="home-section__link">
            Tüm İndirimler
            <BaseIcon name="arrow-right" :size="16" />
          </NuxtLink>
        </div>
        <ProductCardGrid
          :products="saleProducts"
          :columns="4"
          @quick-view="openQuickView"
        />
      </div>
    </section>

    <!-- Brands Grid -->
    <section v-if="brands.length > 0" class="home-section home-container">
      <div class="home-section__header">
        <h2 class="home-section__title">Popüler Markalar</h2>
        <NuxtLink to="/urunler" class="home-section__link">
          Kataloğa Git
          <BaseIcon name="arrow-right" :size="16" />
        </NuxtLink>
      </div>
      <div class="home-brands-grid">
        <NuxtLink
          v-for="brand in brands"
          :key="brand.id"
          :to="`/marka/${brand.slug}`"
          class="home-brand-card"
        >
          <strong class="home-brand-card__name">{{ brand.name }}</strong>
          <span class="home-brand-card__count">{{ brand.productCount }} ürün</span>
        </NuxtLink>
      </div>
    </section>

    <!-- Active Campaigns Preview -->
    <section v-if="activeCampaigns.length > 0" class="home-section home-container">
      <div class="home-section__header">
        <h2 class="home-section__title">Aktif Kampanyalar</h2>
        <NuxtLink to="/kampanyalar" class="home-section__link">
          Tüm Kampanyalar
          <BaseIcon name="arrow-right" :size="16" />
        </NuxtLink>
      </div>
      <div class="home-campaigns-grid">
        <NuxtLink
          v-for="camp in activeCampaigns"
          :key="camp.id"
          to="/kampanyalar"
          class="home-campaign-card"
        >
          <BaseBadge variant="sale" size="sm">{{ camp.badgeText }}</BaseBadge>
          <h3>{{ camp.title }}</h3>
          <p>{{ camp.subtitle }}</p>
          <span v-if="camp.couponCode" class="home-campaign-card__code">
            Kod: {{ camp.couponCode }}
          </span>
        </NuxtLink>
      </div>
    </section>

    <QuickViewModal v-model="quickViewOpen" :product="quickViewProduct" />
  </div>
</template>

<style scoped>
.home-container {
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 var(--space-4);
}

.home-section {
  padding-top: var(--space-10);
  padding-bottom: var(--space-10);
}

.home-surface {
  background-color: var(--color-surface);
}

.home-section__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
}

.home-section__title {
  margin: 0;
  font-size: clamp(1.25rem, 2.5vw, 1.75rem);
  font-weight: 900;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: var(--color-primary);
}

.home-section__link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--color-accent);
  text-decoration: none;
  white-space: nowrap;
}

.home-section__link:hover {
  text-decoration: underline;
}

.home-fallback-hero {
  background: linear-gradient(120deg, #001e62 0%, #004494 100%);
  color: var(--color-white);
  padding: var(--space-12) 0;
}

.home-fallback-hero__inner {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
}

.home-fallback-hero__title {
  margin: 0;
  font-size: clamp(2rem, 5vw, 3.4rem);
  font-weight: 900;
  text-transform: uppercase;
}

.home-fallback-hero__desc {
  margin: 0;
  max-width: 520px;
  color: #dbeafe;
}

.home-pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.home-banner-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

.home-promo-card {
  min-height: 240px;
  padding: var(--space-6);
  border-radius: var(--radius-sm);
  background-size: cover;
  background-position: center;
  color: var(--color-white);
  text-decoration: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
  gap: var(--space-2);
}

.home-promo-card h3 {
  margin: 0;
  font-size: var(--text-2xl);
  font-weight: 900;
  text-transform: uppercase;
}

.home-promo-card p {
  margin: 0;
  font-size: var(--text-sm);
  color: #e2e8f0;
}

.home-promo-card__cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: var(--space-2);
  font-size: var(--text-sm);
  font-weight: 700;
  color: #93c5fd;
}

.home-brands-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-3);
}

.home-brand-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: var(--space-5) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background-color: var(--color-white);
  text-decoration: none;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}

.home-brand-card:hover {
  border-color: var(--color-primary);
  box-shadow: var(--shadow-sm);
}

.home-brand-card__name {
  font-size: var(--text-base);
  font-weight: 900;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-primary);
}

.home-brand-card__count {
  font-size: var(--text-xs);
  color: var(--color-text-muted);
}

.home-campaigns-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

.home-campaign-card {
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-left: 4px solid var(--color-primary);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface);
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
}

.home-campaign-card h3 {
  margin: 0;
  font-size: var(--text-base);
  font-weight: 800;
  color: var(--color-primary);
}

.home-campaign-card p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.home-campaign-card__code {
  font-size: var(--text-xs);
  font-weight: 700;
  color: var(--color-accent);
  background-color: var(--color-primary-soft);
  padding: 4px 8px;
  border-radius: var(--radius-xs);
}

@media (min-width: 768px) {
  .home-banner-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .home-brands-grid {
    grid-template-columns: repeat(4, 1fr);
  }
  .home-campaigns-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1024px) {
  .home-container {
    padding: 0 var(--space-6);
  }
}
</style>
