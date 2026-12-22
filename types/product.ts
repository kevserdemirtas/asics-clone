export type ProductGender = 'men' | 'women' | 'unisex' | 'kids'

export type PronationType = 'neutral' | 'overpronation' | 'underpronation' | 'not-applicable'

export type SurfaceType = 'road' | 'trail' | 'track' | 'indoor' | 'court' | 'all-terrain'

export interface ProductColorOption {
  name: string
  hex: string
  images: string[]
}

export interface ProductSpec {
  weightGrams?: number
  heelDropMm?: number
  cushioningLevel?: 'low' | 'medium' | 'high' | 'max'
  material?: string
  pronation?: PronationType
  surface?: SurfaceType
  technologies?: string[]
}

export interface Product {
  id: string
  sku: string
  slug: string
  name: string
  subtitle: string
  description: string
  brandId: string
  brandName: string
  categoryId: string
  categorySlug: string
  categoryName: string
  price: number
  originalPrice: number | null
  discountPercent: number
  currency: 'TRY'
  gender: ProductGender
  sizes: string[]
  colors: ProductColorOption[]
  images: string[]
  thumbnail: string
  rating: number
  reviewCount: number
  stock: number
  inStock: boolean
  isNew: boolean
  isFeatured: boolean
  isBestSeller: boolean
  tags: string[]
  specs: ProductSpec
  createdAt: string
}
