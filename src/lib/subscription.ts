import { SubscriptionPlanInfo } from '@/types'

export const SUBSCRIPTION_PLANS: SubscriptionPlanInfo[] = [
  {
    id: 'FREE',
    name: 'Gratis',
    price: 0,
    period: 'Selamanya',
    color: 'from-gray-400 to-gray-500',
    features: [
      'Akses resep publik',
      'Simpan hingga 5 favorit',
      'Beri ulasan & rating',
      'Akses komunitas',
    ],
  },
  {
    id: 'BASIC',
    name: 'Basic',
    price: 29000,
    period: 'per bulan',
    color: 'from-brand-400 to-brand-600',
    popular: true,
    features: [
      'Semua fitur Gratis',
      'Favorit tanpa batas',
      'Filter & pencarian lanjutan',
      'Akses resep premium',
      'Tanpa iklan',
    ],
  },
  {
    id: 'PRO',
    name: 'Pro',
    price: 59000,
    period: 'per bulan',
    color: 'from-purple-500 to-indigo-600',
    features: [
      'Semua fitur Basic',
      'Unggah resep sendiri',
      'Analitik resep',
      'Badge Chef Pro',
      'Prioritas dukungan',
    ],
  },
]
