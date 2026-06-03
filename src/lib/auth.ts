import Cookies from 'js-cookie'
import { User } from '@/types'

export function saveAuth(token: string, user: User) {
  Cookies.set('token', token, { expires: 1 })
  Cookies.set('user', JSON.stringify(user), { expires: 1 })
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-updated'))
  }
}

export function clearAuth() {
  Cookies.remove('token')
  Cookies.remove('user')
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-updated'))
  }
}

export function getToken(): string | undefined {
  return Cookies.get('token')
}

export function getUser(): User | null {
  const raw = Cookies.get('user')
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function isAdmin(): boolean {
  return getUser()?.role === 'ADMIN'
}

export function isLoggedIn(): boolean {
  return !!getToken()
}
