export interface User {
  id: number
  name: string
  email: string
  role: 'ADMIN' | 'USER'
  createdAt: string
  updatedAt: string
  subscriptionPlan?: 'FREE' | 'BASIC' | 'PRO'
  subscriptionExpiry?: string | null
}

export interface AuthResponse {
  accessToken: string
  user: User
}

export interface LoginDto {
  email: string
  password: string
}

export interface RegisterDto {
  name: string
  email: string
  password: string
}

export interface Category {
  id: number
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

export interface Recipe {
  id: number
  title: string
  description: string
  ingredients: string
  instructions: string
  cookingTime: number
  servings: number
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  imageUrl?: string
  averageRating: number
  ratingCount: number
  categoryId: number
  category?: Category
  createdAt: string
  updatedAt: string
  isFavorited?: boolean
}

export interface Review {
  id: number
  rating: number
  comment?: string
  userId: number
  recipeId: number
  user?: { name: string; email: string }
  createdAt: string
  updatedAt: string
}

export interface Favorite {
  id: number
  userId: number
  recipeId: number
  recipe: Recipe
  createdAt: string
}

export type SubscriptionPlan = 'FREE' | 'BASIC' | 'PRO'

export interface SubscriptionPlanInfo {
  id: SubscriptionPlan
  name: string
  price: number
  period: string
  features: string[]
  color: string
  popular?: boolean
}

export interface SubscriptionPlanDetails {
  id: SubscriptionPlan
  name: string
  price: number
  periodDays: number
  periodLabel: string
  features: string[]
  popular?: boolean
}

export type SubscriptionStatus = 'PENDING' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'FAILED'

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED' | 'EXPIRED'

export interface SubscriptionSnapshot {
  id: number
  plan: SubscriptionPlan
  status: SubscriptionStatus
  amount: number
  currency: string
  periodDays: number
  startsAt?: string | null
  expiresAt?: string | null
  createdAt: string
  updatedAt: string
}

export interface PaymentTransaction {
  id: number
  orderId: string
  subscriptionId: number
  userId: number
  provider: string
  status: PaymentStatus
  paymentToken: string
  paymentUrl?: string | null
  grossAmount: number
  paidAt?: string | null
  createdAt: string
  updatedAt: string
  subscription?: SubscriptionSnapshot | null
  amount?: number
  paymentMethod?: string
  externalId?: string
}

export interface SubscriptionRecord extends SubscriptionSnapshot {
  userId: number
  paymentTransaction?: PaymentTransaction | null
}

export interface SubscriptionMeResponse {
  user: User
  activeSubscription: SubscriptionRecord | null
  latestSubscription: SubscriptionRecord | null
}

export interface CheckoutSubscriptionResponse {
  message: string
  plan: SubscriptionPlanDetails
  user: User
  subscription: SubscriptionRecord | null
  payment: PaymentTransaction
}

export interface PaymentNotificationPayload {
  orderId: string
  status: PaymentStatus
}

export type Subscription = SubscriptionRecord
export type CheckoutResponse = CheckoutSubscriptionResponse

export interface ApiError {
  message: string
  statusCode: number
}
