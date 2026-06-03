'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { CheckCircle, Crown, ArrowRight, Loader2 } from 'lucide-react'
import DashboardLayout from '@/app/layout-dashboard'
import { authApi } from '@/lib/api'
import { getToken, saveAuth } from '@/lib/auth'

export default function LanggananSuksesContent() {
  const searchParams = useSearchParams()
  const plan = searchParams.get('plan') ?? 'BASIC'
  const [refreshing, setRefreshing] = useState(true)

  useEffect(() => {
    async function refresh() {
      try {
        const res = await authApi.me()
        const token = getToken()

        if (token && res.data) {
          saveAuth(token, res.data)
        }
      } catch {
        // Abaikan error, halaman sukses tetap bisa ditampilkan.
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
      <div className="mx-auto max-w-md py-16 text-center">
        {refreshing ? (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-brand-500" />
            <p className="text-gray-500">Memverifikasi pembayaran...</p>
          </div>
        ) : (
          <>
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-10 w-10 text-green-500" />
            </div>

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-sm font-medium text-brand-600">
              <Crown className="h-4 w-4" />
              Langganan Aktif
            </div>

            <h1 className="mb-3 font-display text-3xl font-bold text-gray-900">
              Pembayaran Berhasil!
            </h1>
            <p className="mb-8 text-gray-500">
              Selamat! Paket <span className="font-semibold text-brand-600">{planLabel[plan] ?? plan}</span>{' '}
              kamu sudah aktif. Nikmati semua fitur premium sekarang.
            </p>

            <div className="flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/resep" className="btn-primary">
                Jelajahi Resep <ArrowRight className="h-4 w-4" />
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
