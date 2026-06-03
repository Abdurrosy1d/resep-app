// ─── Auth ───────────────────────────────────────────────────────────────────
export interface User {
  id: number
  name: string
  email: string
  role: 'ADMIN' | 'USER'
  createdAt: string
  updatedAt: string
  subscriptionPlan?: 'FREE' | 'BASIC' | 'PRO'
  subscriptionExpiry?: string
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

// ─── Category ────────────────────────────────────────────────────────────────
export interface Category {
  id: number
  name: string
  description?: string
  createdAt: string
  updatedAt: string
}

// ─── Recipe ──────────────────────────────────────────────────────────────────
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

// ─── Review ──────────────────────────────────────────────────────────────────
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

// ─── Favorite ────────────────────────────────────────────────────────────────
export interface Favorite {
  id: number
  userId: number
  recipeId: number
  recipe: Recipe
  createdAt: string
}

// ─── Subscription ────────────────────────────────────────────────────────────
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

export interface Subscription {
  id: number
  userId: number
  plan: SubscriptionPlan
  status: 'PENDING' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED'
  startDate?: string
  endDate?: string
  createdAt: string
  updatedAt: string
}

export interface PaymentTransaction {
  id: number
  subscriptionId: number
  userId: number
  amount: number
  status: 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED' | 'EXPIRED'
  paymentMethod?: string
  externalId?: string
  createdAt: string
  updatedAt: string
}

export interface CheckoutResponse {
  subscription: Subscription
  payment: PaymentTransaction
  message: string
}

// ─── API Response ────────────────────────────────────────────────────────────
export interface ApiError {
  message: string
  statusCode: number
}
