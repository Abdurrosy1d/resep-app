import axios from 'axios'
import Cookies from 'js-cookie'
import type {
  CheckoutSubscriptionResponse,
  PaymentNotificationPayload,
  PaymentTransaction,
  SubscriptionMeResponse,
  SubscriptionPlanDetails,
} from '@/types'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = Cookies.get('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('token')
      Cookies.remove('user')

      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  me: () => api.get('/users/me'),
}

export const recipesApi = {
  getAll: () => api.get('/recipes'),
  getOne: (id: number) => api.get(`/recipes/${id}`),
  create: (data: FormData | object) => api.post('/recipes', data),
  update: (id: number, data: object) => api.patch(`/recipes/${id}`, data),
  delete: (id: number) => api.delete(`/recipes/${id}`),
}

export const categoriesApi = {
  getAll: () => api.get('/categories'),
  getOne: (id: number) => api.get(`/categories/${id}`),
  create: (data: object) => api.post('/categories', data),
  update: (id: number, data: object) => api.patch(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
}

export const favoritesApi = {
  getAll: () => api.get('/favorites'),
  add: (recipeId: number) => api.post(`/favorites/${recipeId}`),
  remove: (recipeId: number) => api.delete(`/favorites/${recipeId}`),
}

export const reviewsApi = {
  getByRecipe: (recipeId: number) => api.get(`/reviews/recipe/${recipeId}`),
  getMyReviews: () => api.get('/reviews/me'),
  create: (recipeId: number, data: { rating: number; comment?: string }) =>
    api.post(`/reviews/recipe/${recipeId}`, data),
  update: (recipeId: number, data: { rating: number; comment?: string }) =>
    api.patch(`/reviews/recipe/${recipeId}`, data),
  delete: (recipeId: number) => api.delete(`/reviews/recipe/${recipeId}`),
}

export const subscriptionsApi = {
  getPlans: () => api.get<SubscriptionPlanDetails[]>('/subscriptions/plans'),
  getMe: () => api.get<SubscriptionMeResponse>('/subscriptions/me'),
  checkout: (plan: 'FREE' | 'BASIC' | 'PRO') =>
    api.post<CheckoutSubscriptionResponse>('/subscriptions/checkout', { plan }),
}

export const paymentsApi = {
  getMyPayments: () => api.get<PaymentTransaction[]>('/payments/me'),
  notify: async (payload: PaymentNotificationPayload) => {
    try {
      return await api.post('/payments/notification', payload)
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return api.post('/payments', payload)
      }

      throw error
    }
  },
}

export const usersApi = {
  getAll: () => api.get('/users'),
  getOne: (id: number) => api.get(`/users/${id}`),
}
