<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Product } from '~~/types'
import { useCart } from '~/composables/useCart'
import { useFavoritesStore } from '~/stores/favorites'
import { useToast } from '~/composables/useToast'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import ProductPrice from '~/components/molecules/ProductPrice.vue'
import QuantitySelector from '~/components/molecules/QuantitySelector.vue'
import RatingSummary from '~/components/molecules/RatingSummary.vue'

const props = defineProps<{
  modelValue: boolean
  product: Product | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const cart = useCart()
const favoritesStore = useFavoritesStore()
const toast = useToast()

const selectedColorName = ref('')
const selectedSize = ref('')
const quantity = ref(1)

watch(
  () => props.product,
  (nextProduct) => {
    if (!nextProduct) return
    selectedColorName.value = nextProduct.colors[0]?.name ?? ''
    selectedSize.value = nextProduct.sizes[0] ?? ''
    quantity.value = 1
  },
  { immediate: true },
)

const activeColor = computed(() => {
  if (!props.product) return null
  return props.product.colors.find((c) => c.name === selectedColorName.value) ?? props.product.colors[0] ?? null
})

const displayImage = computed(() => {
  return activeColor.value?.images[0] ?? props.product?.thumbnail ?? ''
})

function close(): void {
  emit('update:modelValue', false)
}

async function handleAddToCart(): Promise<void> {
  if (!props.product || !props.product.inStock) return
  if (!selectedSize.value) {
    toast.warning('Lütfen bir beden seçin.')
    return
  }
  await cart.addToCart(props.product, {
    size: selectedSize.value,
    color: activeColor.value?.name,
    colorHex: activeColor.value?.hex,
    quantity: quantity.value,
    openDrawer: true,
  })
  close()
}

function handleToggleFavorite(): void {
  if (!props.product) return
  const added = favoritesStore.toggleFavorite(props.product.id, props.product)
  toast.info(added ? 'Favorilere eklendi.' : 'Favorilerden çıkarıldı.')
}
</script>

<template>
  <Teleport to="body">
    <Transition name="qv-fade">
      <div
        v-if="props.modelValue && props.product"
        class="qv-modal__backdrop"
        role="presentation"
        @click.self="close"
      >
        <div class="qv-modal" role="dialog" aria-modal="true" :aria-label="props.product.name">
          <button
            type="button"
            class="qv-modal__close"
            aria-label="Kapat"
            @click="close"
          >
            <BaseIcon name="x" :size="20" />
          </button>

          <div class="qv-modal__grid">
            <div class="qv-modal__media">
              <BaseImage :src="displayImage" :alt="props.product.name" aspect-ratio="square" rounded="sm" />
            </div>

            <div class="qv-modal__info">
              <div class="qv-modal__badges">
                <BaseBadge variant="neutral" size="sm">{{ props.product.brandName }}</BaseBadge>
                <BaseBadge v-if="props.product.isNew" variant="new" size="sm">Yeni</BaseBadge>
                <BaseBadge v-if="!props.product.inStock" variant="danger" size="sm">Stokta Yok</BaseBadge>
              </div>

              <h2 class="qv-modal__title">{{ props.product.name }}</h2>
              <RatingSummary
                :rating="props.product.rating"
                :review-count="props.product.reviewCount"
                compact
              />

              <ProductPrice
                :price="props.product.price"
                :original-price="props.product.originalPrice"
                :discount-percent="props.product.discountPercent"
                size="xl"
              />

              <p class="qv-modal__desc">{{ props.product.subtitle }}</p>

              <!-- Colors -->
              <div v-if="props.product.colors.length > 0" class="qv-modal__group">
                <span class="qv-modal__label">Renk: <strong>{{ activeColor?.name }}</strong></span>
                <div class="qv-modal__swatches">
                  <button
                    v-for="color in props.product.colors"
                    :key="color.name"
                    type="button"
                    class="qv-modal__swatch"
                    :class="{ 'qv-modal__swatch--active': color.name === activeColor?.name }"
                    :style="{ backgroundColor: color.hex }"
                    :aria-label="color.name"
                    @click="selectedColorName = color.name"
                  />
                </div>
              </div>

              <!-- Sizes -->
              <div v-if="props.product.sizes.length > 0" class="qv-modal__group">
                <span class="qv-modal__label">Beden</span>
                <div class="qv-modal__sizes">
                  <button
                    v-for="size in props.product.sizes"
                    :key="size"
                    type="button"
                    class="qv-modal__size"
                    :class="{ 'qv-modal__size--active': selectedSize === size }"
                    @click="selectedSize = size"
                  >
                    {{ size }}
                  </button>
                </div>
              </div>

              <!-- Actions -->
              <div class="qv-modal__actions">
                <QuantitySelector
                  v-model="quantity"
                  :max="Math.max(1, props.product.stock)"
                  :disabled="!props.product.inStock"
                />
                <BaseButton
                  variant="primary"
                  size="md"
                  class="qv-modal__add-btn"
                  :disabled="!props.product.inStock"
                  @click="handleAddToCart"
                >
                  {{ props.product.inStock ? 'Sepete Ekle' : 'Stokta Yok' }}
                </BaseButton>
                <BaseButton
                  variant="outline"
                  size="md"
                  icon-only
                  aria-label="Favorilere ekle"
                  @click="handleToggleFavorite"
                >
                  <BaseIcon
                    name="heart"
                    :size="18"
                    :color="favoritesStore.isFavorite(props.product.id) ? '#d71920' : 'currentColor'"
                  />
                </BaseButton>
              </div>

              <NuxtLink
                :to="`/urunler/${props.product.slug}`"
                class="qv-modal__detail-link"
                @click="close"
              >
                Ürün detay sayfasına git
                <BaseIcon name="arrow-right" :size="15" />
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.qv-modal__backdrop {
  position: fixed;
  inset: 0;
  z-index: 1150;
  background-color: rgba(11, 22, 51, 0.62);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
}

.qv-modal {
  position: relative;
  width: min(860px, 100%);
  max-height: 92vh;
  overflow-y: auto;
  background-color: var(--color-white);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-lg);
  padding: var(--space-5);
}

.qv-modal__close {
  position: absolute;
  top: var(--space-3);
  right: var(--space-3);
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background-color: var(--color-white);
  cursor: pointer;
}

.qv-modal__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-6);
}

.qv-modal__info {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.qv-modal__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.qv-modal__title {
  margin: 0;
  font-size: var(--text-xl);
  font-weight: 800;
  color: var(--color-primary);
  line-height: 1.25;
}

.qv-modal__desc {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-secondary);
}

.qv-modal__group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qv-modal__label {
  font-size: var(--text-xs);
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.qv-modal__swatches {
  display: flex;
  gap: 8px;
}

.qv-modal__swatch {
  width: 28px;
  height: 28px;
  border-radius: var(--radius-full);
  border: 2px solid var(--color-white);
  box-shadow: 0 0 0 1px var(--color-border-strong);
  cursor: pointer;
}

.qv-modal__swatch--active {
  box-shadow: 0 0 0 2px var(--color-primary);
}

.qv-modal__sizes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qv-modal__size {
  min-width: 44px;
  height: 36px;
  padding: 0 10px;
  border: 1.5px solid var(--color-border-strong);
  border-radius: var(--radius-xs);
  background-color: var(--color-white);
  font-size: var(--text-xs);
  font-weight: 700;
  cursor: pointer;
}

.qv-modal__size--active {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-white);
}

.qv-modal__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.qv-modal__add-btn {
  flex: 1;
  min-width: 160px;
}

.qv-modal__detail-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--color-accent);
  text-decoration: none;
  margin-top: var(--space-1);
}

.qv-modal__detail-link:hover {
  text-decoration: underline;
}

.qv-fade-enter-active,
.qv-fade-leave-active {
  transition: opacity 0.2s ease;
}

.qv-fade-enter-from,
.qv-fade-leave-to {
  opacity: 0;
}

@media (min-width: 768px) {
  .qv-modal {
    padding: var(--space-6);
  }
  .qv-modal__grid {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
}
</style>
