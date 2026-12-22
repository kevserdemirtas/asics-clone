export type UserRole = 'customer' | 'admin'

export interface UserPreferences {
  newsletterOptIn: boolean
  favoriteCategories: string[]
  preferredSize: string | null
  language: 'tr' | 'en'
}

export interface User {
  uid: string
  email: string
  displayName: string
  firstName: string
  lastName: string
  phone: string | null
  photoURL: string | null
  role: UserRole
  emailVerified: boolean
  defaultAddressId: string | null
  wishlistProductIds: string[]
  preferences: UserPreferences
  createdAt: string
  updatedAt: string
}
