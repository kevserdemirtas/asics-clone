<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { Product } from '~~/types'
import { useFavoritesStore } from '~/stores/favorites'
import { useProducts } from '~/composables/useProducts'
import { useToast } from '~/composables/useToast'

useSeoMeta({
  title: 'Favorilerim — ASICS Clone',
  description: 'Beğendiğiniz ve kaydettiğiniz koşu ve spor ürünlerini görüntüleyin.',
})

const favoritesStore = useFavoritesStore()
const { fetchProductByIdOrSlug } = useProducts()
const toast = useToast()

const loading = ref(false)
const quickViewOpen = ref(false)
const quickViewProduct = ref<Product | null>(null)

const favoriteProducts = computed(() => favoritesStore.items)

onMounted(async () => {
  favoritesStore.hydrateFromStorage()
  const missingIds = favoritesStore.productIds.filter(
    (id) => !favoritesStore.items.some((item) => item.id === id),
  )
  if (missingIds.length === 0) return

  loading.value = true
  try {
    const fetched = await Promise.all(
      missingIds.map((id) => fetchProductByIdOrSlug(id).catch(() => null)),
    )
    const valid = fetched.filter((item): item is Product => item !== null)
    if (valid.length > 0) {
      favoritesStore.setItems([...favoritesStore.items, ...valid])
    }
  } finally {
    loading.value = false
  }
})

function handleClearAll(): void {
  favoritesStore.clearFavorites()
  toast.info('Favori listeniz temizlendi.')
}

function openQuickView(product: Product): void {
  quickViewProduct.value = product
  quickViewOpen.value = true
}

const breadcrumbItems = [
  { label: 'Ana Sayfa', to: '/' },
  { label: 'Favorilerim' },
]
</script>

<template>
  <div class="favorites-page">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="favorites-page__header">
      <div>
        <h1 class="favorites-page__title">Favorilerim</h1>
        <p class="favorites-page__count">{{ favoritesStore.count }} ürün kayıtlı</p>
      </div>
      <BaseButton
        v-if="!favoritesStore.isEmpty"
        variant="outline"
        size="sm"
        @click="handleClearAll"
      >
        <BaseIcon name="trash" :size="15" />
        Listeyi Temizle
      </BaseButton>
    </header>

    <ProductCardGrid
      :products="favoriteProducts"
      :loading="loading"
      :columns="4"
      empty-title="Henüz favori ürününüz yok"
      empty-description="Beğendiğiniz ürünlerdeki kalp ikonuna tıklayarak favori listenize ekleyebilirsiniz."
      @quick-view="openQuickView"
      @reset-filters="navigateTo('/urunler')"
    />

    <QuickViewModal v-model="quickViewOpen" :product="quickViewProduct" />
  </div>
</template>

<style scoped>
.favorites-page {
  max-width: 1360px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4) var(--space-12);
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

.favorites-page__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-3);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.favorites-page__title {
  margin: 0;
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: 900;
  text-transform: uppercase;
  color: var(--color-primary);
}

.favorites-page__count {
  margin: 4px 0 0;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

@media (min-width: 1024px) {
  .favorites-page {
    padding: var(--space-6) var(--space-6) var(--space-12);
  }
}
</style>
