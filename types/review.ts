export interface Review {
  id: string
  productId: string
  userId: string
  userName: string
  rating: number
  title: string
  comment: string
  fitFeedback: 'runs_small' | 'true_to_size' | 'runs_large'
  isVerifiedPurchase: boolean
  helpfulCount: number
  images: string[]
  createdAt: string
}
