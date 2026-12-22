<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Brand, Category, FilterParams, Product, ProductGender, ProductSortOption, SurfaceType } from '~~/types'
import { useProducts } from '~/composables/useProducts'
import { useUiStore } from '~/stores/ui'

useSeoMeta({
  title: 'Tüm Ürünler — ASICS Clone',
  description: 'Koşu, patika, tenis ve günlük spor ürünlerini kategori, marka, cinsiyet ve fiyata göre filtreleyin.',
})

const route = useRoute()
const uiStore = useUiStore()
const { fetchProducts, fetchCategories, fetchBrands } = useProducts()

function parseQueryToFilters(): FilterParams {
  const q = route.query
  return {
    q: typeof q.q === 'string' ? q.q : undefined,
    category: typeof q.category === 'string' ? q.category : undefined,
    brand: typeof q.brand === 'string' ? q.brand : undefined,
    gender: typeof q.gender === 'string' ? (q.gender as ProductGender) : undefined,
    surface: typeof q.surface === 'string' ? (q.surface as SurfaceType) : undefined,
    onSale: q.onSale === 'true' ? true : undefined,
    isNew: q.isNew === 'true' ? true : undefined,
    isFeatured: q.isFeatured === 'true' ? true : undefined,
    inStock: q.inStock === 'true' ? true : undefined,
    minPrice: typeof q.minPrice === 'string' && q.minPrice ? Number(q.minPrice) : undefined,
    maxPrice: typeof q.maxPrice === 'string' && q.maxPrice ? Number(q.maxPrice) : undefined,
    sort: typeof q.sort === 'string' ? (q.sort as ProductSortOption) : 'featured',
    page: typeof q.page === 'string' && Number(q.page) > 0 ? Number(q.page) : 1,
    limit: 12,
  }
}

const filters = ref<FilterParams>(parseQueryToFilters())

const sortOptions = [
  { label: 'Öne Çıkanlar', value: 'featured' },
  { label: 'En Yeniler', value: 'newest' },
  { label: 'Fiyat: Düşükten Yükseğe', value: 'price_asc' },
  { label: 'Fiyat: Yüksekten Düşüğe', value: 'price_desc' },
  { label: 'En Yüksek Puan', value: 'rating_desc' },
  { label: 'En Çok İndirim', value: 'discount_desc' },
]

const { data: metaData } = await useAsyncData('catalog-meta', async () => {
  try {
    const [categories, brands] = await Promise.all([fetchCategories(), fetchBrands()])
    return { categories, brands }
  } catch {
    return { categories: [] as Category[], brands: [] as Brand[] }
  }
})

const { data: productsRes, pending, refresh } = await useAsyncData(
  'catalog-products',
  async () => {
    try {
      return await fetchProducts(filters.value)
    } catch {
      return null
    }
  },
)

const products = computed(() => productsRes.value?.data ?? [])
const pagination = computed(() => productsRes.value?.meta ?? null)
const categories = computed(() => metaData.value?.categories ?? [])
const brands = computed(() => metaData.value?.brands ?? [])

const breadcrumbItems = [
  { label: 'Ana Sayfa', to: '/' },
  { label: 'Ürünler' },
]

const quickViewOpen = ref(false)
const quickViewProduct = ref<Product | null>(null)

function syncRouteAndFetch(nextFilters: FilterParams): void {
  filters.value = { ...nextFilters }
  const query: Record<string, string> = {}
  const entries = Object.entries(nextFilters) as Array<[keyof FilterParams, FilterParams[keyof FilterParams]]>
  for (const [k, v] of entries) {
    if (v !== undefined && v !== '' && k !== 'limit') {
      query[k] = String(v)
    }
  }
  navigateTo({ path: '/urunler', query })
}

watch(
  () => route.query,
  () => {
    filters.value = parseQueryToFilters()
    refresh()
  },
)

function handleSortChange(val: string): void {
  syncRouteAndFetch({ ...filters.value, sort: val as ProductSortOption, page: 1 })
}

function handlePageChange(page: number): void {
  syncRouteAndFetch({ ...filters.value, page })
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function handleReset(): void {
  syncRouteAndFetch({ page: 1, limit: 12, sort: 'featured' })
}

function openQuickView(product: Product): void {
  quickViewProduct.value = product
  quickViewOpen.value = true
}
</script>

<template>
  <div class="catalog-page">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="catalog-page__header">
      <div>
        <h1 class="catalog-page__title">Tüm Ürünler</h1>
        <p class="catalog-page__count">
          {{ pagination?.total ?? products.length }} ürün listeleniyor
        </p>
      </div>

      <div class="catalog-page__toolbar">
        <BaseButton
          variant="outline"
          size="sm"
          class="catalog-page__mobile-filter"
          @click="uiStore.openFilterDrawer()"
        >
          <BaseIcon name="sliders" :size="16" />
          Filtrele
        </BaseButton>

        <div class="catalog-page__sort">
          <BaseSelect
            :model-value="filters.sort ?? 'featured'"
            :options="sortOptions"
            size="sm"
            aria-label="Sıralama"
            @update:model-value="handleSortChange"
          />
        </div>
      </div>
    </header>

    <div class="catalog-page__layout">
      <FilterSidebar
        v-model="filters"
        :categories="categories"
        :brands="brands"
        @apply="syncRouteAndFetch"
        @reset="handleReset"
      />

      <div class="catalog-page__content">
        <ProductCardGrid
          :products="products"
          :loading="pending"
          :columns="3"
          @quick-view="openQuickView"
          @reset-filters="handleReset"
        />

        <div v-if="pagination && pagination.totalPages > 1" class="catalog-page__pagination">
          <Pagination
            :current-page="pagination.page"
            :total-pages="pagination.totalPages"
            @change="handlePageChange"
          />
        </div>
      </div>
    </div>

    <QuickViewModal v-model="quickViewOpen" :product="quickViewProduct" />
  </div>
</template>

<style scoped>
.catalog-page {
  max-width: 1360px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.catalog-page__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.catalog-page__title {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: 900;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: var(--color-primary);
}

.catalog-page__count {
  margin: 4px 0 0;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.catalog-page__toolbar {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.catalog-page__sort {
  width: 220px;
}

.catalog-page__layout {
  display: flex;
  gap: var(--space-6);
  align-items: flex-start;
}

.catalog-page__content {
  flex: 1;
  min-width: 0;
}

.catalog-page__pagination {
  margin-top: var(--space-8);
  display: flex;
  justify-content: center;
}

@media (min-width: 640px) {
  .catalog-page__header {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
}

@media (min-width: 1024px) {
  .catalog-page {
    padding: var(--space-6) var(--space-6) var(--space-12);
  }
  .catalog-page__mobile-filter {
    display: none;
  }
}
</style>
