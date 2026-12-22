export interface CartItem {
  id: string
  productId: string
  slug: string
  name: string
  brandName: string
  thumbnail: string
  price: number
  originalPrice: number | null
  currency: 'TRY'
  size: string
  color: string
  colorHex: string
  quantity: number
  maxStock: number
  addedAt: string
}
