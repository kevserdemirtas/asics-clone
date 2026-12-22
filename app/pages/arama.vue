<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Product } from '~~/types'
import { useProducts } from '~/composables/useProducts'
import type { SearchResultPayload } from '~/composables/useProducts'

useSeoMeta({
  title: 'Arama — ASICS Clone',
  description: 'Ürün, kategori ve markalar arasında hızlı arama yapın.',
})

const route = useRoute()
const query = ref(typeof route.query.q === 'string' ? route.query.q : '')
const { searchCatalog } = useProducts()

const { data: result, pending, refresh } = await useAsyncData('search-results', async () => {
  const q = query.value.trim()
  if (!q) {
    return {
      query: '',
      products: [] as Product[],
      categories: [],
      brands: [],
      totalProducts: 0,
    } as SearchResultPayload
  }
  try {
    return await searchCatalog(q, 24)
  } catch {
    return {
      query: q,
      products: [] as Product[],
      categories: [],
      brands: [],
      totalProducts: 0,
    } as SearchResultPayload
  }
})

watch(
  () => route.query.q,
  (nextQ) => {
    query.value = typeof nextQ === 'string' ? nextQ : ''
    refresh()
  },
)

function handleSearch(nextQuery: string): void {
  navigateTo({ path: '/arama', query: nextQuery ? { q: nextQuery } : {} })
}

const breadcrumbItems = [
  { label: 'Ana Sayfa', to: '/' },
  { label: 'Arama' },
]

const quickViewOpen = ref(false)
const quickViewProduct = ref<Product | null>(null)
const hasQuery = computed(() => query.value.trim().length > 0)
</script>

<template>
  <div class="search-page">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="search-page__header">
      <h1 class="search-page__title">Ürün Arama</h1>
      <div class="search-page__bar">
        <SearchBar
          v-model="query"
          size="lg"
          :loading="pending"
          placeholder="Model, teknoloji, kategori veya marka arayın..."
          @search="handleSearch"
          @clear="handleSearch('')"
        />
      </div>
    </header>

    <template v-if="hasQuery && result">
      <div v-if="result.categories.length > 0 || result.brands.length > 0" class="search-page__pills">
        <CategoryPill
          v-for="cat in result.categories"
          :key="cat.id"
          :label="cat.name"
          :count="cat.productCount"
          @click="navigateTo(`/kategori/${cat.slug}`)"
        />
        <CategoryPill
          v-for="brand in result.brands"
          :key="brand.id"
          :label="brand.name"
          :count="brand.productCount"
          @click="navigateTo(`/marka/${brand.slug}`)"
        />
      </div>

      <p class="search-page__meta">
        "<strong>{{ result.query }}</strong>" için <strong>{{ result.totalProducts }}</strong> ürün bulundu.
      </p>

      <ProductCardGrid
        :products="result.products"
        :loading="pending"
        :columns="4"
        empty-title="Sonuç bulunamadı"
        empty-description="Farklı bir anahtar kelime deneyin (ör. Kayano, Nimbus, Trail, Nike)."
        @quick-view="(p) => { quickViewProduct = p; quickViewOpen = true }"
        @reset-filters="handleSearch('')"
      />
    </template>

    <EmptyState
      v-else
      icon="search"
      title="Aramaya başlayın"
      description="Yukarıdaki arama çubuğuna model adı, marka veya spor dalı yazarak katalogda anında arama yapabilirsiniz."
      action-text="Tüm Ürünleri Gör"
      @action="navigateTo('/urunler')"
    />

    <QuickViewModal v-model="quickViewOpen" :product="quickViewProduct" />
  </div>
</template>

<style scoped>
.search-page {
  max-width: 1360px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.search-page__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.search-page__title {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: 900;
  text-transform: uppercase;
  color: var(--color-primary);
}

.search-page__bar {
  max-width: 720px;
}

.search-page__pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.search-page__meta {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

@media (min-width: 1024px) {
  .search-page {
    padding: var(--space-6) var(--space-6) var(--space-12);
  }
}
</style>
