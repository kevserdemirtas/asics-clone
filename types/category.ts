export interface Category {
  id: string
  name: string
  slug: string
  description: string
  image: string
  icon: string
  parentId: string | null
  displayOrder: number
  isFeatured: boolean
  productCount: number
}
