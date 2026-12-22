import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  Banner,
  Brand,
  Campaign,
  Category,
  FilterParams,
  PaginationMeta,
  Product,
} from '~~/types'

export const useCatalogStore = defineStore('catalog', () => {
  const products = ref<Product[]>([])
  const featuredProducts = ref<Product[]>([])
  const currentProduct = ref<Product | null>(null)
  const categories = ref<Category[]>([])
  const brands = ref<Brand[]>([])
  const campaigns = ref<Campaign[]>([])
  const banners = ref<Banner[]>([])
  const pagination = ref<PaginationMeta | null>(null)
  const activeFilters = ref<FilterParams>({
    page: 1,
    limit: 12,
    sort: 'featured',
  })
  const loading = ref(false)
  const error = ref<string | null>(null)

  const featuredCategories = computed(() =>
    categories.value.filter((category) => category.isFeatured),
  )

  const featuredBrands = computed(() =>
    brands.value.filter((brand) => brand.isFeatured),
  )

  const activeCampaigns = computed(() =>
    campaigns.value.filter((campaign) => campaign.isActive),
  )

  const heroBanners = computed(() =>
    banners.value
      .filter((banner) => banner.isActive && banner.position === 'hero')
      .sort((a, b) => a.displayOrder - b.displayOrder),
  )

  const hasActiveFilters = computed(() => {
    const f = activeFilters.value
    return Boolean(
      f.q ||
        f.category ||
        f.brand ||
        f.gender ||
        f.size ||
        f.color ||
        f.surface ||
        f.pronation ||
        f.minPrice !== undefined ||
        f.maxPrice !== undefined ||
        f.minRating !== undefined ||
        f.inStock !== undefined ||
        f.onSale !== undefined ||
        f.isNew !== undefined ||
        f.isFeatured !== undefined ||
        f.isBestSeller !== undefined ||
        f.tag,
    )
  })

  function setProducts(list: Product[], meta: PaginationMeta | null = null): void {
    products.value = list
    pagination.value = meta
  }

  function setFeaturedProducts(list: Product[]): void {
    featuredProducts.value = list
  }

  function setCurrentProduct(product: Product | null): void {
    currentProduct.value = product
  }

  function setCategories(list: Category[]): void {
    categories.value = list
  }

  function setBrands(list: Brand[]): void {
    brands.value = list
  }

  function setCampaigns(list: Campaign[]): void {
    campaigns.value = list
  }

  function setBanners(list: Banner[]): void {
    banners.value = list
  }

  function setFilters(partial: FilterParams, resetPage = true): void {
    activeFilters.value = {
      ...activeFilters.value,
      ...partial,
      ...(resetPage && partial.page === undefined ? { page: 1 } : {}),
    }
  }

  function resetFilters(): void {
    activeFilters.value = {
      page: 1,
      limit: 12,
      sort: 'featured',
    }
  }

  function setLoading(value: boolean): void {
    loading.value = value
  }

  function setError(message: string | null): void {
    error.value = message
  }

  return {
    products,
    featuredProducts,
    currentProduct,
    categories,
    brands,
    campaigns,
    banners,
    pagination,
    activeFilters,
    loading,
    error,
    featuredCategories,
    featuredBrands,
    activeCampaigns,
    heroBanners,
    hasActiveFilters,
    setProducts,
    setFeaturedProducts,
    setCurrentProduct,
    setCategories,
    setBrands,
    setCampaigns,
    setBanners,
    setFilters,
    resetFilters,
    setLoading,
    setError,
  }
})
