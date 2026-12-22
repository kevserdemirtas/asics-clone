export type CampaignDiscountType = 'percentage' | 'fixed_amount' | 'free_shipping' | 'bundle'

export interface Campaign {
  id: string
  title: string
  slug: string
  subtitle: string
  description: string
  badgeText: string
  discountType: CampaignDiscountType
  discountValue: number
  minCartAmount: number
  couponCode: string | null
  targetCategorySlugs: string[]
  targetBrandSlugs: string[]
  image: string
  startDate: string
  endDate: string
  isActive: boolean
}
