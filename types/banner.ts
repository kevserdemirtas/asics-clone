export type BannerPosition = 'hero' | 'mid-page' | 'category-top' | 'promo-strip' | 'footer-promo'

export interface Banner {
  id: string
  title: string
  subtitle: string
  description: string
  position: BannerPosition
  imageDesktop: string
  imageMobile: string
  ctaText: string
  ctaLink: string
  backgroundColor: string
  textColor: string
  badgeText: string | null
  displayOrder: number
  isActive: boolean
  startDate: string
  endDate: string
}
