import axios from 'axios'
import Cookies from 'js-cookie'

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = Cookies.get('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      Cookies.remove('token')
      Cookies.remove('user')
      if (typeof window !== 'undefined') {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  me: () => api.get('/users/me'),
}

// ─── Recipes ─────────────────────────────────────────────────────────────────
export const recipesApi = {
  getAll: () => api.get('/recipes'),
  getOne: (id: number) => api.get(`/recipes/${id}`),
  create: (data: FormData | object) => api.post('/recipes', data),
  update: (id: number, data: object) => api.patch(`/recipes/${id}`, data),
  delete: (id: number) => api.delete(`/recipes/${id}`),
}

// ─── Categories ──────────────────────────────────────────────────────────────
export const categoriesApi = {
  getAll: () => api.get('/categories'),
  getOne: (id: number) => api.get(`/categories/${id}`),
  create: (data: object) => api.post('/categories', data),
  update: (id: number, data: object) => api.patch(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
}

// ─── Favorites ───────────────────────────────────────────────────────────────
export const favoritesApi = {
  getAll: () => api.get('/favorites'),
  add: (recipeId: number) => api.post(`/favorites/${recipeId}`),
  remove: (recipeId: number) => api.delete(`/favorites/${recipeId}`),
}

// ─── Reviews ─────────────────────────────────────────────────────────────────
export const reviewsApi = {
  getByRecipe: (recipeId: number) => api.get(`/reviews/recipe/${recipeId}`),
  getMyReviews: () => api.get('/reviews/me'),
  create: (recipeId: number, data: { rating: number; comment?: string }) =>
    api.post(`/reviews/recipe/${recipeId}`, data),
  update: (recipeId: number, data: { rating: number; comment?: string }) =>
    api.patch(`/reviews/recipe/${recipeId}`, data),
  delete: (recipeId: number) => api.delete(`/reviews/recipe/${recipeId}`),
}

// ─── Users (admin) ───────────────────────────────────────────────────────────
export const usersApi = {
  getAll: () => api.get('/users'),
  getOne: (id: number) => api.get(`/users/${id}`),
}

// ─── Subscriptions ───────────────────────────────────────────────────────────
export const subscriptionsApi = {
  getPlans: () => api.get('/subscriptions/plans'),
  checkout: (plan: string) => api.post('/subscriptions/checkout', { plan }),
  me: () => api.get('/subscriptions/me'),
}

// ─── Payments ────────────────────────────────────────────────────────────────
export const paymentsApi = {
  pay: (paymentId: number, paymentMethod: string) =>
    api.post('/payments', { paymentId, paymentMethod }),
  myPayments: () => api.get('/payments/me'),
}
