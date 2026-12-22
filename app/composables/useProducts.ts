import { storeToRefs } from 'pinia'
import type {
  ApiResponse,
  Banner,
  BannerPosition,
  Brand,
  Campaign,
  Category,
  FilterParams,
  Product,
  Review,
} from '~~/types'
import { useCatalogStore } from '~/stores/catalog'

export interface SearchResultPayload {
  query: string
  products: Product[]
  categories: Category[]
  brands: Brand[]
  totalProducts: number
}

export interface CategoryDetailPayload extends Category {
  priceRange: { min: number; max: number }
  sampleProducts: Product[]
}

function toQueryRecord(params: FilterParams): Record<string, string | number | boolean> {
  const query: Record<string, string | number | boolean> = {}
  const entries = Object.entries(params) as Array<[keyof FilterParams, FilterParams[keyof FilterParams]]>
  for (const [key, value] of entries) {
    if (value !== undefined && value !== '') {
      query[key] = value
    }
  }
  return query
}

function extractErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

export function useProducts() {
  const runtimeConfig = useRuntimeConfig()
  const catalogStore = useCatalogStore()
  const apiBase = runtimeConfig.public.apiBase

  const {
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
  } = storeToRefs(catalogStore)

  async function fetchProducts(params: FilterParams = {}): Promise<ApiResponse<Product[]>> {
    catalogStore.setLoading(true)
    catalogStore.setError(null)
    catalogStore.setFilters(params, params.page === undefined)

    try {
      const response = await $fetch<ApiResponse<Product[]>>(`${apiBase}/api/products`, {
        query: toQueryRecord(catalogStore.activeFilters),
      })
      catalogStore.setProducts(response.data, response.meta ?? null)
      return response
    } catch (err) {
      const message = extractErrorMessage(err, 'Ürünler yüklenirken bir hata oluştu.')
      catalogStore.setError(message)
      throw err
    } finally {
      catalogStore.setLoading(false)
    }
  }

  async function fetchFeaturedProducts(
    options: { limit?: number; type?: 'featured' | 'bestseller' | 'new' | 'sale' } = {},
  ): Promise<Product[]> {
    const response = await $fetch<ApiResponse<Product[]>>(`${apiBase}/api/products/featured`, {
      query: {
        limit: options.limit ?? 8,
        type: options.type ?? 'featured',
      },
    })
    catalogStore.setFeaturedProducts(response.data)
    return response.data
  }

  async function fetchProductByIdOrSlug(idOrSlug: string): Promise<Product | null> {
    catalogStore.setLoading(true)
    catalogStore.setError(null)
    try {
      const response = await $fetch<ApiResponse<Product>>(
        `${apiBase}/api/products/${encodeURIComponent(idOrSlug)}`,
      )
      catalogStore.setCurrentProduct(response.data)
      return response.data
    } catch (err) {
      catalogStore.setCurrentProduct(null)
      catalogStore.setError(extractErrorMessage(err, 'Ürün detayı yüklenemedi.'))
      return null
    } finally {
      catalogStore.setLoading(false)
    }
  }

  async function fetchProductReviews(
    productId: string,
    options: { page?: number; limit?: number; sort?: 'newest' | 'highest' | 'lowest' | 'helpful' } = {},
  ): Promise<ApiResponse<Review[]>> {
    return await $fetch<ApiResponse<Review[]>>(
      `${apiBase}/api/products/${encodeURIComponent(productId)}/reviews`,
      {
        query: {
          page: options.page ?? 1,
          limit: options.limit ?? 10,
          sort: options.sort ?? 'newest',
        },
      },
    )
  }

  async function fetchProductRecommendations(productId: string, limit = 6): Promise<Product[]> {
    const response = await $fetch<ApiResponse<Product[]>>(
      `${apiBase}/api/products/${encodeURIComponent(productId)}/recommendations`,
      { query: { limit } },
    )
    return response.data
  }

  async function fetchCategories(featured?: boolean): Promise<Category[]> {
    const response = await $fetch<ApiResponse<Category[]>>(`${apiBase}/api/categories`, {
      query: featured !== undefined ? { featured } : undefined,
    })
    if (featured === undefined) {
      catalogStore.setCategories(response.data)
    }
    return response.data
  }

  async function fetchCategoryBySlug(slug: string): Promise<CategoryDetailPayload | null> {
    try {
      const response = await $fetch<ApiResponse<CategoryDetailPayload>>(
        `${apiBase}/api/categories/${encodeURIComponent(slug)}`,
      )
      return response.data
    } catch {
      return null
    }
  }

  async function fetchBrands(featured?: boolean): Promise<Brand[]> {
    const response = await $fetch<ApiResponse<Brand[]>>(`${apiBase}/api/brands`, {
      query: featured !== undefined ? { featured } : undefined,
    })
    if (featured === undefined) {
      catalogStore.setBrands(response.data)
    }
    return response.data
  }

  async function fetchCampaigns(active?: boolean): Promise<Campaign[]> {
    const response = await $fetch<ApiResponse<Campaign[]>>(`${apiBase}/api/campaigns`, {
      query: active !== undefined ? { active } : undefined,
    })
    catalogStore.setCampaigns(response.data)
    return response.data
  }

  async function fetchBanners(position?: BannerPosition, active = true): Promise<Banner[]> {
    const response = await $fetch<ApiResponse<Banner[]>>(`${apiBase}/api/banners`, {
      query: {
        ...(position ? { position } : {}),
        active,
      },
    })
    if (!position) {
      catalogStore.setBanners(response.data)
    }
    return response.data
  }

  async function searchCatalog(query: string, limit = 8): Promise<SearchResultPayload> {
    const response = await $fetch<ApiResponse<SearchResultPayload>>(`${apiBase}/api/search`, {
      query: { q: query, limit },
    })
    return response.data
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
    fetchProducts,
    fetchFeaturedProducts,
    fetchProductByIdOrSlug,
    fetchProductReviews,
    fetchProductRecommendations,
    fetchCategories,
    fetchCategoryBySlug,
    fetchBrands,
    fetchCampaigns,
    fetchBanners,
    searchCatalog,
    resetFilters: catalogStore.resetFilters,
  }
}
