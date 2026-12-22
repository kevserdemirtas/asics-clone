import type { ProductGender, PronationType, SurfaceType } from './product'

export type ProductSortOption =
  | 'featured'
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'rating_desc'
  | 'discount_desc'
  | 'name_asc'
  | 'name_desc'

export interface FilterParams {
  q?: string
  category?: string
  brand?: string
  gender?: ProductGender
  size?: string
  color?: string
  surface?: SurfaceType
  pronation?: PronationType
  minPrice?: number
  maxPrice?: number
  minRating?: number
  inStock?: boolean
  onSale?: boolean
  isNew?: boolean
  isFeatured?: boolean
  isBestSeller?: boolean
  tag?: string
  sort?: ProductSortOption
  page?: number
  limit?: number
}
