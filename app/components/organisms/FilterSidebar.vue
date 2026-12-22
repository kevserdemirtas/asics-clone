<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import type { Brand, Category, FilterParams, ProductGender, SurfaceType } from '~~/types'
import { useUiStore } from '~/stores/ui'
import BaseButton from '~/components/atoms/BaseButton.vue'
import BaseCheckbox from '~/components/atoms/BaseCheckbox.vue'
import BaseDivider from '~/components/atoms/BaseDivider.vue'
import BaseIcon from '~/components/atoms/BaseIcon.vue'
import BaseInput from '~/components/atoms/BaseInput.vue'
import FilterGroup from '~/components/molecules/FilterGroup.vue'

const props = withDefaults(
  defineProps<{
    modelValue: FilterParams
    categories: Category[]
    brands: Brand[]
  }>(),
  {},
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: FilterParams): void
  (e: 'apply', value: FilterParams): void
  (e: 'reset'): void
}>()

const uiStore = useUiStore()
const { isFilterDrawerOpen } = storeToRefs(uiStore)

const minPriceInput = ref(props.modelValue.minPrice !== undefined ? String(props.modelValue.minPrice) : '')
const maxPriceInput = ref(props.modelValue.maxPrice !== undefined ? String(props.modelValue.maxPrice) : '')

watch(
  () => [props.modelValue.minPrice, props.modelValue.maxPrice],
  ([minP, maxP]) => {
    minPriceInput.value = minP !== undefined ? String(minP) : ''
    maxPriceInput.value = maxP !== undefined ? String(maxP) : ''
  },
)

const categoryOptions = computed(() =>
  props.categories.map((cat) => ({
    label: cat.name,
    value: cat.slug,
    count: cat.productCount,
  })),
)

const brandOptions = computed(() =>
  props.brands.map((brand) => ({
    label: brand.name,
    value: brand.slug,
    count: brand.productCount,
  })),
)

const genderOptions = [
  { label: 'Erkek', value: 'men' },
  { label: 'Kadın', value: 'women' },
  { label: 'Unisex', value: 'unisex' },
]

const surfaceOptions = [
  { label: 'Yol (Asfalt)', value: 'road' },
  { label: 'Patika (Trail)', value: 'trail' },
  { label: 'Salon / Indoor', value: 'indoor' },
  { label: 'Kort', value: 'court' },
  { label: 'Tüm Zeminler', value: 'all-terrain' },
]

const selectedCategories = computed(() =>
  props.modelValue.category ? props.modelValue.category.split(',').filter(Boolean) : [],
)

const selectedBrands = computed(() =>
  props.modelValue.brand ? props.modelValue.brand.split(',').filter(Boolean) : [],
)

function updateFilter(partial: FilterParams): void {
  const next: FilterParams = { ...props.modelValue, ...partial, page: 1 }
  emit('update:modelValue', next)
  emit('apply', next)
}

function onCategoriesChange(value: string | string[]): void {
  const list = Array.isArray(value) ? value : [value]
  updateFilter({ category: list.length > 0 ? list.join(',') : undefined })
}

function onBrandsChange(value: string | string[]): void {
  const list = Array.isArray(value) ? value : [value]
  updateFilter({ brand: list.length > 0 ? list.join(',') : undefined })
}

function onGenderChange(value: string | string[]): void {
  const val = Array.isArray(value) ? value[0] : value
  updateFilter({ gender: val ? (val as ProductGender) : undefined })
}

function onSurfaceChange(value: string | string[]): void {
  const val = Array.isArray(value) ? value[0] : value
  updateFilter({ surface: val ? (val as SurfaceType) : undefined })
}

function applyPriceRange(): void {
  const minVal = minPriceInput.value.trim() ? Number(minPriceInput.value) : undefined
  const maxVal = maxPriceInput.value.trim() ? Number(maxPriceInput.value) : undefined
  updateFilter({
    minPrice: minVal !== undefined && Number.isFinite(minVal) ? minVal : undefined,
    maxPrice: maxVal !== undefined && Number.isFinite(maxVal) ? maxVal : undefined,
  })
}

function handleReset(): void {
  minPriceInput.value = ''
  maxPriceInput.value = ''
  emit('reset')
  uiStore.closeFilterDrawer()
}
</script>

<template>
  <!-- Desktop Sidebar -->
  <aside class="filter-sidebar filter-sidebar--desktop" aria-label="Ürün filtreleri">
    <div class="filter-sidebar__head">
      <h2 class="filter-sidebar__heading">
        <BaseIcon name="sliders" :size="18" />
        Filtreler
      </h2>
      <button type="button" class="filter-sidebar__clear" @click="handleReset">
        Temizle
      </button>
    </div>

    <BaseDivider spacing="none" />

    <div class="filter-sidebar__quick">
      <BaseCheckbox
        id="filter-instock"
        label="Sadece stoktakiler"
        :model-value="Boolean(props.modelValue.inStock)"
        @update:model-value="(val) => updateFilter({ inStock: val || undefined })"
      />
      <BaseCheckbox
        id="filter-onsale"
        label="İndirimli ürünler"
        :model-value="Boolean(props.modelValue.onSale)"
        @update:model-value="(val) => updateFilter({ onSale: val || undefined })"
      />
      <BaseCheckbox
        id="filter-isnew"
        label="Yeni gelenler"
        :model-value="Boolean(props.modelValue.isNew)"
        @update:model-value="(val) => updateFilter({ isNew: val || undefined })"
      />
    </div>

    <BaseDivider spacing="none" />

    <FilterGroup
      title="Kategori"
      name="sidebar-category"
      type="checkbox"
      :options="categoryOptions"
      :model-value="selectedCategories"
      @update:model-value="onCategoriesChange"
    />

    <FilterGroup
      title="Marka"
      name="sidebar-brand"
      type="checkbox"
      :options="brandOptions"
      :model-value="selectedBrands"
      @update:model-value="onBrandsChange"
    />

    <FilterGroup
      title="Cinsiyet"
      name="sidebar-gender"
      type="radio"
      :options="genderOptions"
      :model-value="props.modelValue.gender ?? ''"
      @update:model-value="onGenderChange"
    />

    <FilterGroup
      title="Zemin Tipi"
      name="sidebar-surface"
      type="radio"
      :options="surfaceOptions"
      :model-value="props.modelValue.surface ?? ''"
      :default-open="false"
      @update:model-value="onSurfaceChange"
    />

    <section class="filter-sidebar__price">
      <h3 class="filter-sidebar__price-title">Fiyat Aralığı (TL)</h3>
      <div class="filter-sidebar__price-row">
        <BaseInput
          v-model="minPriceInput"
          type="number"
          size="sm"
          placeholder="Min"
          :min="0"
          aria-label="Minimum fiyat"
        />
        <span class="filter-sidebar__dash">-</span>
        <BaseInput
          v-model="maxPriceInput"
          type="number"
          size="sm"
          placeholder="Max"
          :min="0"
          aria-label="Maksimum fiyat"
        />
      </div>
      <BaseButton variant="outline" size="sm" block @click="applyPriceRange">
        Fiyatı Uygula
      </BaseButton>
    </section>
  </aside>

  <!-- Mobile Filter Drawer -->
  <Teleport to="body">
    <Transition name="filter-drawer">
      <div
        v-if="isFilterDrawerOpen"
        class="filter-drawer__backdrop"
        role="presentation"
        @click.self="uiStore.closeFilterDrawer()"
      >
        <aside class="filter-drawer__panel" role="dialog" aria-modal="true" aria-label="Mobil filtreler">
          <div class="filter-drawer__header">
            <h2 class="filter-sidebar__heading">
              <BaseIcon name="sliders" :size="18" />
              Filtreler
            </h2>
            <BaseButton
              variant="ghost"
              size="sm"
              icon-only
              aria-label="Filtreleri kapat"
              @click="uiStore.closeFilterDrawer()"
            >
              <BaseIcon name="x" :size="20" />
            </BaseButton>
          </div>

          <div class="filter-drawer__body">
            <FilterGroup
              title="Kategori"
              name="mobile-category"
              type="checkbox"
              :options="categoryOptions"
              :model-value="selectedCategories"
              @update:model-value="onCategoriesChange"
            />
            <FilterGroup
              title="Marka"
              name="mobile-brand"
              type="checkbox"
              :options="brandOptions"
              :model-value="selectedBrands"
              @update:model-value="onBrandsChange"
            />
            <FilterGroup
              title="Cinsiyet"
              name="mobile-gender"
              type="radio"
              :options="genderOptions"
              :model-value="props.modelValue.gender ?? ''"
              @update:model-value="onGenderChange"
            />
          </div>

          <div class="filter-drawer__footer">
            <BaseButton variant="outline" size="md" @click="handleReset">Temizle</BaseButton>
            <BaseButton variant="primary" size="md" @click="uiStore.closeFilterDrawer()">
              Sonuçları Gör
            </BaseButton>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.filter-sidebar--desktop {
  display: none;
  flex-direction: column;
  width: 260px;
  flex-shrink: 0;
  padding: var(--space-4);
  background-color: var(--color-white);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  align-self: flex-start;
  position: sticky;
  top: 112px;
}

.filter-sidebar__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: var(--space-3);
}

.filter-sidebar__heading {
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: var(--text-base);
  font-weight: 800;
  color: var(--color-primary);
}

.filter-sidebar__clear {
  border: none;
  background: transparent;
  color: var(--color-accent);
  font-size: var(--text-xs);
  font-weight: 700;
  cursor: pointer;
  padding: 2px 4px;
}

.filter-sidebar__clear:hover {
  text-decoration: underline;
}

.filter-sidebar__quick {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: var(--space-3) 0;
}

.filter-sidebar__price {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-top: var(--space-3);
}

.filter-sidebar__price-title {
  margin: 0;
  font-size: var(--text-sm);
  font-weight: 700;
  text-transform: uppercase;
  color: var(--color-primary);
}

.filter-sidebar__price-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.filter-sidebar__dash {
  color: var(--color-text-muted);
  font-weight: 700;
}

.filter-drawer__backdrop {
  position: fixed;
  inset: 0;
  z-index: 1100;
  background-color: rgba(11, 22, 51, 0.55);
  display: flex;
}

.filter-drawer__panel {
  width: min(340px, 90vw);
  height: 100%;
  background-color: var(--color-white);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-lg);
}

.filter-drawer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

.filter-drawer__body {
  flex: 1;
  overflow-y: auto;
  padding: 0 var(--space-4);
}

.filter-drawer__footer {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
  padding: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.filter-drawer-enter-active,
.filter-drawer-leave-active {
  transition: opacity 0.2s ease;
}

.filter-drawer-enter-active .filter-drawer__panel,
.filter-drawer-leave-active .filter-drawer__panel {
  transition: transform 0.22s ease;
}

.filter-drawer-enter-from,
.filter-drawer-leave-to {
  opacity: 0;
}

.filter-drawer-enter-from .filter-drawer__panel,
.filter-drawer-leave-to .filter-drawer__panel {
  transform: translateX(-100%);
}

@media (min-width: 1024px) {
  .filter-sidebar--desktop {
    display: flex;
  }
}
</style>
