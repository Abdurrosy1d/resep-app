import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount)
}

export function difficultyLabel(d: string) {
  const map: Record<string, string> = {
    EASY: 'Mudah',
    MEDIUM: 'Sedang',
    HARD: 'Sulit',
  }
  return map[d] ?? d
}

export function difficultyColor(d: string) {
  const map: Record<string, string> = {
    EASY: 'text-green-600 bg-green-50',
    MEDIUM: 'text-yellow-600 bg-yellow-50',
    HARD: 'text-red-600 bg-red-50',
  }
  return map[d] ?? 'text-gray-600 bg-gray-50'
}

export function getErrorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'response' in err) {
    const res = (err as { response?: { data?: { message?: string } } }).response
    return res?.data?.message ?? 'Terjadi kesalahan'
  }
  return 'Terjadi kesalahan'
}
