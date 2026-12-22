<script setup lang="ts">
import type { Product } from '~~/types'
import { useFavoritesStore } from '~/stores/favorites'
import { useToast } from '~/composables/useToast'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import BaseSkeleton from '~/components/atoms/BaseSkeleton.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import ProductPrice from '~/components/molecules/ProductPrice.vue'
import RatingSummary from '~/components/molecules/RatingSummary.vue'

const props = withDefaults(
  defineProps<{
    products: Product[]
    loading?: boolean
    skeletonCount?: number
    columns?: 2 | 3 | 4
    emptyTitle?: string
    emptyDescription?: string
  }>(),
  {
    loading: false,
    skeletonCount: 8,
    columns: 4,
    emptyTitle: 'Ürün bulunamadı',
    emptyDescription: 'Arama veya filtre kriterlerinizi değiştirerek tekrar deneyin.',
  },
)

const emit = defineEmits<{
  (e: 'quick-view', product: Product): void
  (e: 'reset-filters'): void
}>()

const favoritesStore = useFavoritesStore()
const toast = useToast()

function handleFavoriteToggle(product: Product): void {
  const added = favoritesStore.toggleFavorite(product.id, product)
  if (added) {
    toast.success(`${product.name} favorilere eklendi.`)
  } else {
    toast.info(`${product.name} favorilerden çıkarıldı.`)
  }
}
</script>

<template>
  <div class="product-grid-wrap">
    <!-- Loading Skeletons -->
    <div
      v-if="props.loading"
      class="product-grid"
      :class="`product-grid--cols-${props.columns}`"
      aria-busy="true"
      aria-label="Ürünler yükleniyor"
    >
      <div v-for="n in props.skeletonCount" :key="`skeleton-${n}`" class="product-card-skeleton">
        <BaseSkeleton variant="rect" height="240px" />
        <BaseSkeleton variant="text" width="40%" height="12px" />
        <BaseSkeleton variant="text" width="85%" height="16px" />
        <BaseSkeleton variant="text" width="55%" height="18px" />
      </div>
    </div>

    <!-- Empty State -->
    <EmptyState
      v-else-if="props.products.length === 0"
      icon="search"
      :title="props.emptyTitle"
      :description="props.emptyDescription"
      action-text="Filtreleri Temizle"
      @action="emit('reset-filters')"
    />

    <!-- Product Grid -->
    <div
      v-else
      class="product-grid"
      :class="`product-grid--cols-${props.columns}`"
    >
      <article
        v-for="product in props.products"
        :key="product.id"
        class="product-card"
      >
        <div class="product-card__media">
          <NuxtLink :to="`/urunler/${product.slug}`" class="product-card__image-link">
            <BaseImage
              :src="product.thumbnail"
              :alt="product.name"
              aspect-ratio="square"
            />
          </NuxtLink>

          <!-- Badges -->
          <div class="product-card__badges">
            <BaseBadge v-if="product.discountPercent > 0" variant="sale" size="sm">
              -%{{ product.discountPercent }}
            </BaseBadge>
            <BaseBadge v-if="product.isNew" variant="new" size="sm">
              Yeni
            </BaseBadge>
            <BaseBadge v-if="!product.inStock" variant="neutral" size="sm">
              Tükendi
            </BaseBadge>
          </div>

          <!-- Favorite -->
          <button
            type="button"
            class="product-card__fav"
            :class="{ 'product-card__fav--active': favoritesStore.isFavorite(product.id) }"
            :aria-label="favoritesStore.isFavorite(product.id) ? 'Favorilerden çıkar' : 'Favorilere ekle'"
            @click="handleFavoriteToggle(product)"
          >
            <BaseIcon
              name="heart"
              :size="18"
              :color="favoritesStore.isFavorite(product.id) ? '#d71920' : 'currentColor'"
            />
          </button>

          <!-- Quick View -->
          <div class="product-card__quick">
            <BaseButton
              variant="secondary"
              size="sm"
              block
              @click="emit('quick-view', product)"
            >
              <BaseIcon name="eye" :size="15" />
              Hızlı İncele
            </BaseButton>
          </div>
        </div>

        <div class="product-card__body">
          <div class="product-card__top-meta">
            <span class="product-card__brand">{{ product.brandName }}</span>
            <RatingSummary :rating="product.rating" :review-count="product.reviewCount" compact />
          </div>

          <NuxtLink :to="`/urunler/${product.slug}`" class="product-card__title-link">
            <h3 class="product-card__title">{{ product.name }}</h3>
          </NuxtLink>

          <p class="product-card__subtitle">{{ product.subtitle }}</p>

          <!-- Color Swatches -->
          <div v-if="product.colors.length > 0" class="product-card__colors" aria-label="Renk seçenekleri">
            <span
              v-for="color in product.colors.slice(0, 4)"
              :key="color.name"
              class="product-card__swatch"
              :style="{ backgroundColor: color.hex }"
              :title="color.name"
            />
          </div>

          <div class="product-card__footer">
            <ProductPrice
              :price="product.price"
              :original-price="product.originalPrice"
              :discount-percent="product.discountPercent"
              size="md"
              :show-badge="false"
            />
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.product-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.product-card-skeleton {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.product-card {
  display: flex;
  flex-direction: column;
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  overflow: hidden;
  transition:
    box-shadow var(--transition-base),
    border-color var(--transition-base),
    transform var(--transition-base);
}

.product-card:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.product-card__media {
  position: relative;
  overflow: hidden;
  background-color: var(--color-surface);
}

.product-card__image-link {
  display: block;
}

.product-card__badges {
  position: absolute;
  top: var(--space-2);
  left: var(--space-2);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  pointer-events: none;
}

.product-card__fav {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background-color: rgba(255, 255, 255, 0.92);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition:
    transform var(--transition-fast),
    color var(--transition-fast);
}

.product-card__fav:hover {
  transform: scale(1.06);
  color: var(--color-sale);
}

.product-card__fav--active {
  color: var(--color-sale);
}

.product-card__quick {
  position: absolute;
  left: var(--space-2);
  right: var(--space-2);
  bottom: var(--space-2);
  opacity: 0;
  transform: translateY(6px);
  transition:
    opacity var(--transition-fast),
    transform var(--transition-fast);
}

.product-card:hover .product-card__quick,
.product-card:focus-within .product-card__quick {
  opacity: 1;
  transform: translateY(0);
}

.product-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: var(--space-3);
}

.product-card__top-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.product-card__brand {
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-accent);
}

.product-card__title-link {
  text-decoration: none;
  color: inherit;
}

.product-card__title {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: 700;
  line-height: 1.3;
  color: var(--color-text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-card__title-link:hover .product-card__title {
  color: var(--color-primary);
}

.product-card__subtitle {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-card__colors {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
}

.product-card__swatch {
  width: 12px;
  height: 12px;
  border-radius: var(--radius-full);
  border: 1px solid rgba(0, 0, 0, 0.2);
}

.product-card__footer {
  margin-top: auto;
  padding-top: var(--space-2);
}

@media (min-width: 768px) {
  .product-grid--cols-3,
  .product-grid--cols-4 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .product-card__body {
    padding: var(--space-4);
  }
}

@media (min-width: 1200px) {
  .product-grid {
    gap: var(--space-5);
  }
  .product-grid--cols-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
