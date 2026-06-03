'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { authApi } from '@/lib/api'
import { saveAuth, getToken } from '@/lib/auth'
import DashboardLayout from '@/app/layout-dashboard'
import { CheckCircle, Crown, ArrowRight, Loader2 } from 'lucide-react'
import Link from 'next/link'

export default function LanggananSuksesPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const plan = searchParams.get('plan') ?? 'BASIC'
  const [refreshing, setRefreshing] = useState(true)

  // Refresh user data agar subscriptionPlan terupdate di cookie
  useEffect(() => {
    async function refresh() {
      try {
        const res = await authApi.me()
        const token = getToken()
        if (token && res.data) {
          saveAuth(token, res.data)
        }
      } catch {
        // abaikan error, tetap tampilkan halaman sukses
      } finally {
        setRefreshing(false)
      }
    }
    refresh()
  }, [])

  const planLabel: Record<string, string> = {
    BASIC: 'Basic',
    PRO: 'Pro',
  }

  return (
    <DashboardLayout>
      <div className="max-w-md mx-auto text-center py-16">
        {refreshing ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 animate-spin text-brand-500" />
            <p className="text-gray-500">Memverifikasi pembayaran...</p>
          </div>
        ) : (
          <>
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>

            <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-600 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
              <Crown className="w-4 h-4" />
              Langganan Aktif
            </div>

            <h1 className="font-display text-3xl font-bold text-gray-900 mb-3">
              Pembayaran Berhasil!
            </h1>
            <p className="text-gray-500 mb-8">
              Selamat! Paket <span className="font-semibold text-brand-600">{planLabel[plan] ?? plan}</span> kamu
              sudah aktif. Nikmati semua fitur premium sekarang.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/resep" className="btn-primary">
                Jelajahi Resep <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/langganan" className="btn-secondary">
                Lihat Langganan
              </Link>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
