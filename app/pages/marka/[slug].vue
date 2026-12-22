<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Brand, Product, ProductSortOption } from '~~/types'
import { useProducts } from '~/composables/useProducts'

const route = useRoute()
const slug = computed(() => String(route.params.slug ?? ''))
const sort = ref<ProductSortOption>('featured')
const page = ref(1)

const { fetchBrands, fetchProducts } = useProducts()

const sortOptions = [
  { label: 'Öne Çıkanlar', value: 'featured' },
  { label: 'En Yeniler', value: 'newest' },
  { label: 'Fiyat: Düşükten Yükseğe', value: 'price_asc' },
  { label: 'Fiyat: Yüksekten Düşüğe', value: 'price_desc' },
  { label: 'En Yüksek Puan', value: 'rating_desc' },
]

const { data: brands } = await useAsyncData('brands-all', async () => {
  try {
    return await fetchBrands()
  } catch {
    return [] as Brand[]
  }
})

const brand = computed<Brand | null>(() => {
  return (brands.value ?? []).find((b) => b.slug === slug.value) ?? null
})

const { data: productsRes, pending, refresh } = await useAsyncData(
  () => `brand-products-${slug.value}`,
  async () => {
    try {
      return await fetchProducts({
        brand: slug.value,
        sort: sort.value,
        page: page.value,
        limit: 12,
      })
    } catch {
      return null
    }
  },
)

watch([sort, page], () => {
  refresh()
})

const products = computed(() => productsRes.value?.data ?? [])
const pagination = computed(() => productsRes.value?.meta ?? null)

useSeoMeta({
  title: () => `${brand.value?.name ?? slug.value.toUpperCase()} Ürünleri — ASICS Clone`,
  description: () => brand.value?.description ?? 'Markaya ait spor ve koşu ürünleri.',
})

const breadcrumbItems = computed(() => [
  { label: 'Ana Sayfa', to: '/' },
  { label: 'Ürünler', to: '/urunler' },
  { label: brand.value?.name ?? slug.value.toUpperCase() },
])

const quickViewOpen = ref(false)
const quickViewProduct = ref<Product | null>(null)

function openQuickView(product: Product): void {
  quickViewProduct.value = product
  quickViewOpen.value = true
}
</script>

<template>
  <div class="brand-page">
    <Breadcrumb :items="breadcrumbItems" />

    <section class="brand-page__header">
      <div class="brand-page__info">
        <BaseBadge variant="primary" size="sm">Marka</BaseBadge>
        <h1 class="brand-page__title">{{ brand?.name ?? slug.toUpperCase() }}</h1>
        <p v-if="brand?.description" class="brand-page__desc">{{ brand.description }}</p>
        <div v-if="brand" class="brand-page__meta">
          <BaseTag variant="default">{{ brand.country }}</BaseTag>
          <BaseTag variant="outline">Kuruluş: {{ brand.foundedYear }}</BaseTag>
          <BaseTag variant="primary">{{ brand.productCount }} Ürün</BaseTag>
        </div>
      </div>
    </section>

    <div class="brand-page__toolbar">
      <span class="brand-page__count">{{ pagination?.total ?? products.length }} ürün listeleniyor</span>
      <div class="brand-page__sort">
        <BaseSelect v-model="sort" :options="sortOptions" size="sm" aria-label="Sıralama" />
      </div>
    </div>

    <ProductCardGrid
      :products="products"
      :loading="pending"
      :columns="4"
      empty-title="Bu markaya ait ürün bulunamadı"
      @quick-view="openQuickView"
      @reset-filters="navigateTo('/urunler')"
    />

    <div v-if="pagination && pagination.totalPages > 1" class="brand-page__pagination">
      <Pagination v-model:current-page="page" :total-pages="pagination.totalPages" />
    </div>

    <QuickViewModal v-model="quickViewOpen" :product="quickViewProduct" />
  </div>
</template>

<style scoped>
.brand-page {
  max-width: 1360px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.brand-page__header {
  padding: var(--space-6);
  background: linear-gradient(120deg, #001e62 0%, #0f2e7a 100%);
  color: var(--color-white);
  border-radius: var(--radius-sm);
}

.brand-page__info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
}

.brand-page__title {
  margin: 0;
  font-size: clamp(1.75rem, 4vw, 2.75rem);
  font-weight: 900;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.brand-page__desc {
  margin: 0;
  max-width: 600px;
  font-size: var(--text-sm);
  color: #dbeafe;
}

.brand-page__meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.brand-page__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.brand-page__count {
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  font-weight: 600;
}

.brand-page__sort {
  width: 220px;
}

.brand-page__pagination {
  display: flex;
  justify-content: center;
}

@media (min-width: 1024px) {
  .brand-page {
    padding: var(--space-6) var(--space-6) var(--space-12);
  }
}
</style>
