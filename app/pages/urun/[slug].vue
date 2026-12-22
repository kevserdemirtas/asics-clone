<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Product, Review } from '~~/types'
import { useCart } from '~/composables/useCart'
import { useProducts } from '~/composables/useProducts'
import { useToast } from '~/composables/useToast'
import { useFavoritesStore } from '~/stores/favorites'

const route = useRoute()
const slug = computed(() => String(route.params.slug ?? ''))

const cart = useCart()
const toast = useToast()
const favoritesStore = useFavoritesStore()
const {
  fetchProductByIdOrSlug,
  fetchProductReviews,
  fetchProductRecommendations,
} = useProducts()

const { data: detailData, pending } = await useAsyncData(
  () => `product-detail-${slug.value}`,
  async () => {
    const product = await fetchProductByIdOrSlug(slug.value)
    if (!product) {
      return {
        product: null as Product | null,
        reviews: [] as Review[],
        recommendations: [] as Product[],
      }
    }
    const [reviewsRes, recommendations] = await Promise.all([
      fetchProductReviews(product.id, { limit: 6 }).catch(() => null),
      fetchProductRecommendations(product.id, 4).catch(() => [] as Product[]),
    ])
    return {
      product,
      reviews: reviewsRes?.data ?? [],
      recommendations,
    }
  },
)

const product = computed(() => detailData.value?.product ?? null)
const reviews = computed(() => detailData.value?.reviews ?? [])
const recommendations = computed(() => detailData.value?.recommendations ?? [])

useSeoMeta({
  title: () => (product.value ? `${product.value.name} — ASICS Clone` : 'Ürün Bulunamadı — ASICS Clone'),
  description: () => product.value?.subtitle ?? 'ASICS Clone ürün detay sayfası.',
})

const selectedColorName = ref('')
const selectedSize = ref('')
const activeImage = ref('')
const quantity = ref(1)

watch(
  product,
  (p) => {
    if (!p) return
    selectedColorName.value = p.colors[0]?.name ?? ''
    selectedSize.value = p.sizes[0] ?? ''
    activeImage.value = p.colors[0]?.images[0] ?? p.thumbnail
    quantity.value = 1
  },
  { immediate: true },
)

const activeColor = computed(() => {
  if (!product.value) return null
  return product.value.colors.find((c) => c.name === selectedColorName.value) ?? product.value.colors[0] ?? null
})

const galleryImages = computed(() => {
  if (activeColor.value?.images.length) return activeColor.value.images
  return product.value?.images ?? []
})

function selectColor(name: string): void {
  selectedColorName.value = name
  const match = product.value?.colors.find((c) => c.name === name)
  if (match?.images[0]) {
    activeImage.value = match.images[0]
  }
}

async function handleAddToCart(): Promise<void> {
  if (!product.value || !product.value.inStock) return
  if (!selectedSize.value) {
    toast.warning('Lütfen beden seçin.')
    return
  }
  await cart.addToCart(product.value, {
    size: selectedSize.value,
    color: activeColor.value?.name,
    colorHex: activeColor.value?.hex,
    quantity: quantity.value,
    openDrawer: true,
  })
}

function handleFavorite(): void {
  if (!product.value) return
  const added = favoritesStore.toggleFavorite(product.value.id, product.value)
  toast.info(added ? 'Favorilere eklendi.' : 'Favorilerden çıkarıldı.')
}

const breadcrumbItems = computed(() => [
  { label: 'Ana Sayfa', to: '/' },
  { label: product.value?.categoryName ?? 'Ürünler', to: product.value ? `/kategori/${product.value.categorySlug}` : '/urunler' },
  { label: product.value?.name ?? slug.value },
])

const ratingDistribution = computed(() => {
  const counts = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.value.filter((r) => Math.round(r.rating) === stars).length,
  }))
  return counts
})

const quickViewOpen = ref(false)
const quickViewProduct = ref<Product | null>(null)
</script>

<template>
  <div class="detail-page">
    <div v-if="pending" class="detail-page__loading">
      <BaseSkeleton variant="rect" height="460px" />
      <BaseSkeleton variant="rect" height="460px" />
    </div>

    <EmptyState
      v-else-if="!product"
      icon="search"
      title="Ürün bulunamadı"
      description="Aradığınız ürün kaldırılmış veya bağlantı geçersiz olabilir."
      action-text="Tüm Ürünlere Dön"
      @action="navigateTo('/urunler')"
    />

    <template v-else>
      <Breadcrumb :items="breadcrumbItems" />

      <div class="detail-grid">
        <!-- Gallery -->
        <div class="detail-gallery">
          <div class="detail-gallery__main">
            <BaseImage :src="activeImage || product.thumbnail" :alt="product.name" aspect-ratio="square" rounded="sm" :lazy="false" />
          </div>
          <div v-if="galleryImages.length > 1" class="detail-gallery__thumbs">
            <button
              v-for="img in galleryImages"
              :key="img"
              type="button"
              class="detail-gallery__thumb"
              :class="{ 'detail-gallery__thumb--active': activeImage === img }"
              @click="activeImage = img"
            >
              <BaseImage :src="img" :alt="product.name" aspect-ratio="square" rounded="sm" />
            </button>
          </div>
        </div>

        <!-- Product Info -->
        <div class="detail-info">
          <div class="detail-info__badges">
            <BaseBadge variant="primary" size="sm">{{ product.brandName }}</BaseBadge>
            <BaseBadge v-if="product.isNew" variant="new" size="sm">Yeni</BaseBadge>
            <BaseBadge v-if="product.isBestSeller" variant="success" size="sm">Çok Satan</BaseBadge>
            <BaseBadge v-if="!product.inStock" variant="danger" size="sm">Tükendi</BaseBadge>
          </div>

          <h1 class="detail-info__title">{{ product.name }}</h1>
          <p class="detail-info__subtitle">{{ product.subtitle }}</p>

          <RatingSummary :rating="product.rating" :review-count="product.reviewCount" compact />

          <ProductPrice
            :price="product.price"
            :original-price="product.originalPrice"
            :discount-percent="product.discountPercent"
            size="xl"
          />

          <BaseDivider spacing="sm" />

          <!-- Color -->
          <div v-if="product.colors.length > 0" class="detail-info__group">
            <span class="detail-info__label">Renk: <strong>{{ activeColor?.name }}</strong></span>
            <div class="detail-info__colors">
              <button
                v-for="color in product.colors"
                :key="color.name"
                type="button"
                class="detail-info__swatch"
                :class="{ 'detail-info__swatch--active': color.name === activeColor?.name }"
                :style="{ backgroundColor: color.hex }"
                :aria-label="color.name"
                @click="selectColor(color.name)"
              />
            </div>
          </div>

          <!-- Size -->
          <div v-if="product.sizes.length > 0" class="detail-info__group">
            <span class="detail-info__label">Beden Seçimi</span>
            <div class="detail-info__sizes">
              <button
                v-for="size in product.sizes"
                :key="size"
                type="button"
                class="detail-info__size"
                :class="{ 'detail-info__size--active': selectedSize === size }"
                @click="selectedSize = size"
              >
                {{ size }}
              </button>
            </div>
          </div>

          <!-- Actions -->
          <div class="detail-info__actions">
            <QuantitySelector
              v-model="quantity"
              :max="Math.max(1, product.stock)"
              :disabled="!product.inStock"
            />
            <BaseButton
              variant="primary"
              size="lg"
              class="detail-info__add"
              :disabled="!product.inStock"
              @click="handleAddToCart"
            >
              <BaseIcon name="cart" :size="18" />
              {{ product.inStock ? 'Sepete Ekle' : 'Stokta Yok' }}
            </BaseButton>
            <BaseButton
              variant="outline"
              size="lg"
              icon-only
              aria-label="Favorilere ekle"
              @click="handleFavorite"
            >
              <BaseIcon
                name="heart"
                :size="20"
                :color="favoritesStore.isFavorite(product.id) ? '#d71920' : 'currentColor'"
              />
            </BaseButton>
          </div>

          <AlertBanner
            variant="info"
            message="2.500 TL üzeri siparişlerde ücretsiz hızlı kargo ve 90 gün kolay iade hakkı."
          />

          <p class="detail-info__desc">{{ product.description }}</p>

          <!-- Specs -->
          <div class="detail-specs">
            <h2 class="detail-specs__title">Teknik Özellikler</h2>
            <dl class="detail-specs__list">
              <div v-if="product.specs.weightGrams" class="detail-specs__row">
                <dt>Ağırlık</dt>
                <dd>{{ product.specs.weightGrams }} g</dd>
              </div>
              <div v-if="product.specs.heelDropMm !== undefined" class="detail-specs__row">
                <dt>Topuk-Burun Farkı (Drop)</dt>
                <dd>{{ product.specs.heelDropMm }} mm</dd>
              </div>
              <div v-if="product.specs.cushioningLevel" class="detail-specs__row">
                <dt>Yastıklama</dt>
                <dd>{{ product.specs.cushioningLevel }}</dd>
              </div>
              <div v-if="product.specs.surface" class="detail-specs__row">
                <dt>Zemin</dt>
                <dd>{{ product.specs.surface }}</dd>
              </div>
              <div v-if="product.specs.material" class="detail-specs__row">
                <dt>Malzeme</dt>
                <dd>{{ product.specs.material }}</dd>
              </div>
            </dl>
            <div v-if="product.specs.technologies?.length" class="detail-specs__techs">
              <BaseTag v-for="tech in product.specs.technologies" :key="tech" variant="primary">
                {{ tech }}
              </BaseTag>
            </div>
          </div>
        </div>
      </div>

      <!-- Reviews -->
      <section class="detail-section">
        <h2 class="detail-section__title">Müşteri Değerlendirmeleri</h2>
        <RatingSummary
          :rating="product.rating"
          :review-count="product.reviewCount"
          :distribution="ratingDistribution"
        />
        <div v-if="reviews.length > 0" class="detail-reviews">
          <article v-for="rev in reviews" :key="rev.id" class="detail-review-card">
            <div class="detail-review-card__head">
              <BaseAvatar :name="rev.userName" size="sm" />
              <div>
                <strong>{{ rev.userName }}</strong>
                <BaseRating :value="rev.rating" size="sm" />
              </div>
              <BaseBadge v-if="rev.isVerifiedPurchase" variant="success" size="sm">Doğrulanmış Alım</BaseBadge>
            </div>
            <h3>{{ rev.title }}</h3>
            <p>{{ rev.comment }}</p>
          </article>
        </div>
      </section>

      <!-- Recommendations -->
      <section v-if="recommendations.length > 0" class="detail-section">
        <h2 class="detail-section__title">Benzer Ürünler</h2>
        <ProductCardGrid
          :products="recommendations"
          :columns="4"
          @quick-view="(p) => { quickViewProduct = p; quickViewOpen = true }"
        />
      </section>

      <QuickViewModal v-model="quickViewOpen" :product="quickViewProduct" />
    </template>
  </div>
</template>

<style scoped>
.detail-page {
  max-width: 1360px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.detail-page__loading {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-8);
}

.detail-gallery {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.detail-gallery__thumbs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-2);
}

.detail-gallery__thumb {
  padding: 0;
  border: 2px solid var(--color-border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: transparent;
  cursor: pointer;
}

.detail-gallery__thumb--active {
  border-color: var(--color-primary);
}

.detail-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.detail-info__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.detail-info__title {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2.1rem);
  font-weight: 900;
  color: var(--color-primary);
  line-height: 1.2;
}

.detail-info__subtitle {
  margin: 0;
  font-size: var(--text-base);
  color: var(--color-text-secondary);
}

.detail-info__group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-info__label {
  font-size: var(--text-xs);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-secondary);
}

.detail-info__colors {
  display: flex;
  gap: 10px;
}

.detail-info__swatch {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  border: 2px solid var(--color-white);
  box-shadow: 0 0 0 1px var(--color-border-strong);
  cursor: pointer;
}

.detail-info__swatch--active {
  box-shadow: 0 0 0 2.5px var(--color-primary);
}

.detail-info__sizes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.detail-info__size {
  min-width: 50px;
  height: 40px;
  padding: 0 12px;
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  background-color: var(--color-white);
  font-size: var(--text-sm);
  font-weight: 700;
  cursor: pointer;
}

.detail-info__size--active {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-white);
}

.detail-info__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.detail-info__add {
  flex: 1;
  min-width: 180px;
}

.detail-info__desc {
  margin: 0;
  font-size: var(--text-sm);
  line-height: 1.65;
  color: var(--color-text-secondary);
}

.detail-specs {
  padding: var(--space-4);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.detail-specs__title {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: 800;
  text-transform: uppercase;
  color: var(--color-primary);
}

.detail-specs__list {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-specs__row {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-sm);
  border-bottom: 1px dashed var(--color-border);
  padding-bottom: 6px;
}

.detail-specs__row dt {
  color: var(--color-text-muted);
}

.detail-specs__row dd {
  margin: 0;
  font-weight: 600;
  color: var(--color-text);
}

.detail-specs__techs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.detail-section__title {
  margin: 0;
  font-size: var(--text-xl);
  font-weight: 900;
  text-transform: uppercase;
  color: var(--color-primary);
}

.detail-reviews {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-4);
}

.detail-review-card {
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.detail-review-card__head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  flex-wrap: wrap;
}

.detail-review-card h3 {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: 700;
}

.detail-review-card p {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

@media (min-width: 768px) {
  .detail-page__loading,
  .detail-grid {
    grid-template-columns: 1fr 1fr;
  }
  .detail-reviews {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .detail-page {
    padding: var(--space-6) var(--space-6) var(--space-12);
  }
}
</style>
