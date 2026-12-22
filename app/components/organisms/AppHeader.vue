<script setup lang="ts">
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useDebounceFn } from '~/composables/useDebounce'
import { useProducts } from '~/composables/useProducts'
import type { SearchResultPayload } from '~/composables/useProducts'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import BaseBadge from '~/components/atoms/BaseBadge.vue'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseImage from '~/components/atoms/BaseImage.vue'
import BasePrice from '~/components/atoms/BasePrice.vue'
import SearchBar from '~/components/molecules/SearchBar.vue'

const uiStore = useUiStore()
const cartStore = useCartStore()
const favoritesStore = useFavoritesStore()
const authStore = useAuthStore()
const { searchCatalog } = useProducts()

const { isSearchOpen } = storeToRefs(uiStore)
const { totalCount: cartCount } = storeToRefs(cartStore)
const { count: favoritesCount } = storeToRefs(favoritesStore)
const { isAuthenticated, displayName } = storeToRefs(authStore)

const searchQuery = ref('')
const searchLoading = ref(false)
const searchResults = ref<SearchResultPayload | null>(null)

const navLinks = [
  { label: 'Yol Koşusu', to: '/urunler?category=yol-kosu-ayakkabilari' },
  { label: 'Patika & Trail', to: '/urunler?category=patika-trail-kosusu' },
  { label: 'Yarış', to: '/urunler?category=yaris-karbon-plakali' },
  { label: 'Sportstyle', to: '/urunler?category=sportstyle-gunluk' },
  { label: 'Giyim', to: '/urunler?category=kosu-tisort-ust-giyim' },
  { label: 'İndirim', to: '/urunler?onSale=true', highlight: true },
]

const debouncedSearch = useDebounceFn(async (q: string) => {
  const trimmed = q.trim()
  if (trimmed.length < 2) {
    searchResults.value = null
    searchLoading.value = false
    return
  }
  searchLoading.value = true
  try {
    searchResults.value = await searchCatalog(trimmed, 5)
  } catch {
    searchResults.value = null
  } finally {
    searchLoading.value = false
  }
}, 280)

watch(searchQuery, (nextVal) => {
  debouncedSearch.run(nextVal)
})

function handleSearchSubmit(query: string): void {
  if (!query) return
  uiStore.closeSearch()
  navigateTo({ path: '/urunler', query: { q: query } })
}

function toggleSearch(): void {
  if (isSearchOpen.value) {
    uiStore.closeSearch()
  } else {
    uiStore.openSearch()
  }
}

function handleClearSearch(): void {
  searchQuery.value = ''
  searchResults.value = null
}
</script>

<template>
  <header class="app-header">
    <!-- Top Promo Strip -->
    <div class="app-header__promo">
      <div class="app-header__promo-inner">
        <span class="app-header__promo-text">
          <BaseIcon name="truck" :size="14" color="#ffffff" />
          2.500 TL ve üzeri siparişlerde ücretsiz hızlı kargo
        </span>
        <NuxtLink to="/urunler?onSale=true" class="app-header__promo-link">
          Kış Koşusu İndirimi · KIS30
        </NuxtLink>
      </div>
    </div>

    <!-- Main Navbar -->
    <div class="app-header__bar">
      <div class="app-header__inner">
        <!-- Mobile Menu Trigger -->
        <BaseButton
          variant="ghost"
          size="sm"
          icon-only
          aria-label="Menüyü aç"
          class="app-header__menu-btn"
          @click="uiStore.openMobileMenu()"
        >
          <BaseIcon name="menu" :size="22" />
        </BaseButton>

        <!-- Brand Logo -->
        <NuxtLink to="/" class="app-header__brand" aria-label="ASICS Türkiye Ana Sayfa">
          <span class="app-header__logo-mark" aria-hidden="true">a</span>
          <span class="app-header__logo-text">asics</span>
        </NuxtLink>

        <!-- Desktop Navigation -->
        <nav class="app-header__nav" aria-label="Ana menü">
          <NuxtLink
            v-for="link in navLinks"
            :key="link.to"
            :to="link.to"
            class="app-header__nav-link"
            :class="{ 'app-header__nav-link--highlight': link.highlight }"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>

        <!-- Actions -->
        <div class="app-header__actions">
          <BaseButton
            variant="ghost"
            size="sm"
            icon-only
            aria-label="Ürün ara"
            @click="toggleSearch"
          >
            <BaseIcon :name="isSearchOpen ? 'x' : 'search'" :size="20" />
          </BaseButton>

          <NuxtLink
            :to="isAuthenticated ? '/hesabim' : '/giris'"
            class="app-header__action-link app-header__desktop-only"
            :aria-label="isAuthenticated ? `Hesabım (${displayName})` : 'Giriş yap'"
          >
            <BaseIcon name="user" :size="20" />
          </NuxtLink>

          <NuxtLink
            to="/favoriler"
            class="app-header__action-link"
            aria-label="Favorilerim"
          >
            <BaseIcon name="heart" :size="20" />
            <BaseBadge
              v-if="favoritesCount > 0"
              variant="primary"
              size="sm"
              pill
              class="app-header__counter"
            >
              {{ favoritesCount }}
            </BaseBadge>
          </NuxtLink>

          <button
            type="button"
            class="app-header__action-link app-header__cart-btn"
            aria-label="Sepetim"
            @click="uiStore.openCartDrawer()"
          >
            <BaseIcon name="cart" :size="20" />
            <BaseBadge
              v-if="cartCount > 0"
              variant="sale"
              size="sm"
              pill
              class="app-header__counter"
            >
              {{ cartCount }}
            </BaseBadge>
          </button>
        </div>
      </div>
    </div>

    <!-- Expandable Live Search Drawer -->
    <Transition name="header-drop">
      <div v-if="isSearchOpen" class="app-header__search-panel">
        <div class="app-header__search-inner">
          <SearchBar
            v-model="searchQuery"
            :loading="searchLoading"
            size="lg"
            placeholder="GEL-KAYANO, Nimbus, koşu tişörtü veya marka ara..."
            @search="handleSearchSubmit"
            @clear="handleClearSearch"
          />

          <div v-if="searchResults && searchQuery.trim().length >= 2" class="app-header__search-results">
            <div v-if="searchResults.products.length > 0" class="app-header__result-list">
              <NuxtLink
                v-for="product in searchResults.products"
                :key="product.id"
                :to="`/urunler/${product.slug}`"
                class="app-header__result-item"
                @click="uiStore.closeSearch()"
              >
                <div class="app-header__result-thumb">
                  <BaseImage :src="product.thumbnail" :alt="product.name" aspect-ratio="square" rounded="sm" />
                </div>
                <div class="app-header__result-meta">
                  <span class="app-header__result-brand">{{ product.brandName }}</span>
                  <span class="app-header__result-name">{{ product.name }}</span>
                </div>
                <BasePrice :amount="product.price" size="sm" tone="primary" />
              </NuxtLink>
              <NuxtLink
                :to="{ path: '/urunler', query: { q: searchQuery.trim() } }"
                class="app-header__result-all"
                @click="uiStore.closeSearch()"
              >
                Tüm {{ searchResults.totalProducts }} sonucu görüntüle
                <BaseIcon name="arrow-right" :size="15" />
              </NuxtLink>
            </div>
            <p v-else class="app-header__result-empty">
              "{{ searchQuery }}" için eşleşen ürün bulunamadı.
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 900;
  background-color: var(--color-white);
  box-shadow: var(--shadow-sm);
}

.app-header__promo {
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 0.72rem;
}

.app-header__promo-inner {
  max-width: 1360px;
  margin: 0 auto;
  padding: 6px var(--space-4);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.app-header__promo-text {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.app-header__promo-link {
  color: #fde68a;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
}

.app-header__promo-link:hover {
  text-decoration: underline;
}

.app-header__bar {
  border-bottom: 1px solid var(--color-border);
}

.app-header__inner {
  max-width: 1360px;
  margin: 0 auto;
  height: 68px;
  padding: 0 var(--space-4);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.app-header__menu-btn {
  display: inline-flex;
}

.app-header__brand {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  color: var(--color-primary);
  flex-shrink: 0;
}

.app-header__logo-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50% 50% 50% 10%;
  background-color: var(--color-primary);
  color: var(--color-white);
  font-size: 1.35rem;
  font-weight: 900;
  font-style: italic;
  line-height: 1;
}

.app-header__logo-text {
  font-size: 1.45rem;
  font-weight: 900;
  letter-spacing: -0.04em;
  text-transform: lowercase;
}

.app-header__nav {
  display: none;
  align-items: center;
  gap: var(--space-6);
}

.app-header__nav-link {
  position: relative;
  font-size: var(--text-sm);
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  text-decoration: none;
  color: var(--color-text);
  padding: var(--space-2) 0;
  transition: color var(--transition-fast);
}

.app-header__nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background-color: var(--color-primary);
  transform: scaleX(0);
  transition: transform var(--transition-fast);
}

.app-header__nav-link:hover {
  color: var(--color-primary);
}

.app-header__nav-link:hover::after {
  transform: scaleX(1);
}

.app-header__nav-link--highlight {
  color: var(--color-sale);
}

.app-header__actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.app-header__action-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  border-radius: var(--radius-xs);
  color: var(--color-text);
  text-decoration: none;
  cursor: pointer;
  transition:
    background-color var(--transition-fast),
    color var(--transition-fast);
}

.app-header__action-link:hover {
  background-color: var(--color-surface);
  color: var(--color-primary);
}

.app-header__counter {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-size: 0.65rem;
}

.app-header__desktop-only {
  display: none;
}

.app-header__search-panel {
  position: absolute;
  left: 0;
  right: 0;
  top: 100%;
  background-color: var(--color-white);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow-lg);
}

.app-header__search-inner {
  max-width: 820px;
  margin: 0 auto;
  padding: var(--space-5) var(--space-4);
}

.app-header__search-results {
  margin-top: var(--space-4);
  border-top: 1px solid var(--color-border);
  padding-top: var(--space-3);
}

.app-header__result-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.app-header__result-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2);
  border-radius: var(--radius-sm);
  text-decoration: none;
  color: inherit;
  transition: background-color var(--transition-fast);
}

.app-header__result-item:hover {
  background-color: var(--color-surface);
}

.app-header__result-thumb {
  width: 48px;
  flex-shrink: 0;
}

.app-header__result-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.app-header__result-brand {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-accent);
}

.app-header__result-name {
  font-size: var(--text-sm);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.app-header__result-all {
  margin-top: var(--space-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
  font-weight: 700;
  color: var(--color-primary);
  text-decoration: none;
  border-radius: var(--radius-xs);
  background-color: var(--color-primary-soft);
}

.app-header__result-empty {
  margin: 0;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  text-align: center;
  padding: var(--space-3) 0;
}

.header-drop-enter-active,
.header-drop-leave-active {
  transition: all 0.18s ease;
}

.header-drop-enter-from,
.header-drop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 639px) {
  .app-header__promo-link {
    display: none;
  }
  .app-header__promo-inner {
    justify-content: center;
  }
}

@media (min-width: 768px) {
  .app-header__inner {
    padding: 0 var(--space-6);
  }
  .app-header__desktop-only {
    display: inline-flex;
  }
}

@media (min-width: 1024px) {
  .app-header__menu-btn {
    display: none;
  }
  .app-header__nav {
    display: flex;
  }
}
</style>
