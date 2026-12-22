import type { Address } from './address'
import type { CartItem } from './cart-item'

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export type PaymentMethod = 'credit_card' | 'debit_card' | 'bank_transfer' | 'cash_on_delivery'

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface Order {
  id: string
  orderNumber: string
  userId: string
  items: CartItem[]
  subtotal: number
  discountAmount: number
  shippingCost: number
  totalAmount: number
  currency: 'TRY'
  couponCode: string | null
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  shippingAddress: Address
  billingAddress: Address
  trackingNumber: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
}
