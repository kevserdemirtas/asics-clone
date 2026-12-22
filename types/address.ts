export type AddressType = 'home' | 'work' | 'other'

export interface Address {
  id: string
  userId: string
  title: string
  type: AddressType
  fullName: string
  phone: string
  country: string
  city: string
  district: string
  neighborhood: string
  streetAddress: string
  postalCode: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}
