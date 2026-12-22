<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Product, ProductSortOption } from '~~/types'
import { useProducts } from '~/composables/useProducts'

const route = useRoute()
const slug = computed(() => String(route.params.slug ?? ''))
const sort = ref<ProductSortOption>('featured')
const page = ref(1)

const { fetchCategoryBySlug, fetchProducts } = useProducts()

const sortOptions = [
  { label: 'Öne Çıkanlar', value: 'featured' },
  { label: 'En Yeniler', value: 'newest' },
  { label: 'Fiyat: Düşükten Yükseğe', value: 'price_asc' },
  { label: 'Fiyat: Yüksekten Düşüğe', value: 'price_desc' },
  { label: 'En Yüksek Puan', value: 'rating_desc' },
]

const { data: category } = await useAsyncData(
  () => `category-${slug.value}`,
  () => fetchCategoryBySlug(slug.value),
)

const { data: productsRes, pending, refresh } = await useAsyncData(
  () => `category-products-${slug.value}`,
  async () => {
    try {
      return await fetchProducts({
        category: slug.value,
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
  title: () => `${category.value?.name ?? 'Kategori'} — ASICS Clone`,
  description: () => category.value?.description ?? 'Kategoriye ait spor ve koşu ürünleri.',
})

const breadcrumbItems = computed(() => [
  { label: 'Ana Sayfa', to: '/' },
  { label: 'Ürünler', to: '/urunler' },
  { label: category.value?.name ?? slug.value },
])

const quickViewOpen = ref(false)
const quickViewProduct = ref<Product | null>(null)

function openQuickView(product: Product): void {
  quickViewProduct.value = product
  quickViewOpen.value = true
}
</script>

<template>
  <div class="cat-page">
    <Breadcrumb :items="breadcrumbItems" />

    <section class="cat-page__hero">
      <div class="cat-page__hero-body">
        <BaseBadge variant="new" size="sm">Kategori</BaseBadge>
        <h1 class="cat-page__title">{{ category?.name ?? slug }}</h1>
        <p v-if="category?.description" class="cat-page__desc">
          {{ category.description }}
        </p>
        <div v-if="category" class="cat-page__stats">
          <BaseTag variant="primary">{{ category.productCount }} Ürün</BaseTag>
          <BaseTag v-if="category.priceRange.max > 0" variant="outline">
            <BasePrice :amount="category.priceRange.min" size="sm" /> –
            <BasePrice :amount="category.priceRange.max" size="sm" />
          </BaseTag>
        </div>
      </div>
      <div v-if="category?.image" class="cat-page__hero-media">
        <BaseImage :src="category.image" :alt="category.name" aspect-ratio="16/9" rounded="sm" />
      </div>
    </section>

    <div class="cat-page__toolbar">
      <span class="cat-page__count">{{ pagination?.total ?? products.length }} ürün bulundu</span>
      <div class="cat-page__sort">
        <BaseSelect
          v-model="sort"
          :options="sortOptions"
          size="sm"
          aria-label="Sıralama"
        />
      </div>
    </div>

    <ProductCardGrid
      :products="products"
      :loading="pending"
      :columns="4"
      empty-title="Bu kategoride ürün bulunamadı"
      @quick-view="openQuickView"
      @reset-filters="navigateTo('/urunler')"
    />

    <div v-if="pagination && pagination.totalPages > 1" class="cat-page__pagination">
      <Pagination
        v-model:current-page="page"
        :total-pages="pagination.totalPages"
      />
    </div>

    <QuickViewModal v-model="quickViewOpen" :product="quickViewProduct" />
  </div>
</template>

<style scoped>
.cat-page {
  max-width: 1360px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.cat-page__hero {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-5);
  padding: var(--space-6);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  align-items: center;
}

.cat-page__hero-body {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-3);
}

.cat-page__title {
  margin: 0;
  font-size: clamp(1.5rem, 3.5vw, 2.5rem);
  font-weight: 900;
  text-transform: uppercase;
  color: var(--color-primary);
}

.cat-page__desc {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
  max-width: 560px;
}

.cat-page__stats {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.cat-page__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.cat-page__count {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
}

.cat-page__sort {
  width: 220px;
}

.cat-page__pagination {
  display: flex;
  justify-content: center;
}

@media (min-width: 768px) {
  .cat-page__hero {
    grid-template-columns: 1.2fr 0.8fr;
  }
}

@media (min-width: 1024px) {
  .cat-page {
    padding: var(--space-6) var(--space-6) var(--space-12);
  }
}
</style>
