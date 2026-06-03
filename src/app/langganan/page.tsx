'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/app/layout-dashboard'
import { SUBSCRIPTION_PLANS } from '@/lib/subscription'
import { formatCurrency, getErrorMessage } from '@/lib/utils'
import { getUser } from '@/lib/auth'
import { subscriptionsApi, paymentsApi } from '@/lib/api'
import { CheckoutResponse } from '@/types'
import { Check, Crown, Zap, Loader2, X, CreditCard, Wallet, Building2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const PAYMENT_METHODS = [
  { id: 'BANK_TRANSFER', label: 'Transfer Bank', icon: Building2 },
  { id: 'EWALLET', label: 'E-Wallet', icon: Wallet },
  { id: 'CREDIT_CARD', label: 'Kartu Kredit', icon: CreditCard },
]

export default function LanggananPage() {
  const router = useRouter()
  const user = getUser()

  // Modal state
  const [showModal, setShowModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [selectedMethod, setSelectedMethod] = useState('BANK_TRANSFER')
  const [checkout, setCheckout] = useState<CheckoutResponse | null>(null)
  const [step, setStep] = useState<'method' | 'confirm' | 'processing'>('method')
  const [loading, setLoading] = useState(false)

  // Aktif subscription
  const [activePlan, setActivePlan] = useState<string>(user?.subscriptionPlan ?? 'FREE')

  useEffect(() => {
    subscriptionsApi.me()
      .then((res) => {
        const sub = Array.isArray(res.data) ? res.data[0] : res.data
        if (sub?.plan) setActivePlan(sub.plan)
      })
      .catch(() => {/* abaikan jika belum ada */})
  }, [])

  async function handlePilih(planId: string) {
    if (!user) {
      toast.error('Silakan login terlebih dahulu')
      router.push('/login')
      return
    }
    setSelectedPlan(planId)
    setStep('method')
    setShowModal(true)
  }

  async function handleCheckout() {
    if (!selectedPlan) return
    setLoading(true)
    try {
      const res = await subscriptionsApi.checkout(selectedPlan)
      setCheckout(res.data)
      setStep('confirm')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  async function handleBayar() {
    if (!checkout?.payment?.id) return
    setStep('processing')
    setLoading(true)
    try {
      await paymentsApi.pay(checkout.payment.id, selectedMethod)
      toast.success('Pembayaran berhasil!')
      setShowModal(false)
      router.push(`/langganan/sukses?plan=${selectedPlan}`)
    } catch (err) {
      toast.error(getErrorMessage(err))
      setStep('confirm')
    } finally {
      setLoading(false)
    }
  }

  const planInfo = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan)

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-600 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <Crown className="w-4 h-4" />
            Pilih Paket Langganan
          </div>
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">
            Tingkatkan Pengalaman Memasakmu
          </h1>
          <p className="text-gray-500">
            Pilih paket yang sesuai dengan kebutuhanmu. Batalkan kapan saja.
          </p>
        </div>

        {/* Plan cards */}
        <div className="grid md:grid-cols-3 gap-5">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = activePlan === plan.id || (!activePlan && plan.id === 'FREE')
            return (
              <div
                key={plan.id}
                className={cn(
                  'card p-6 relative overflow-hidden',
                  plan.popular && 'ring-2 ring-brand-500'
                )}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-brand-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
                    Populer
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute top-0 left-0 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-br-xl">
                    Aktif
                  </div>
                )}

                <div className={cn('w-10 h-10 rounded-xl bg-gradient-to-br mb-4 flex items-center justify-center', plan.color)}>
                  {plan.id === 'PRO' ? (
                    <Crown className="w-5 h-5 text-white" />
                  ) : plan.id === 'BASIC' ? (
                    <Zap className="w-5 h-5 text-white" />
                  ) : (
                    <Check className="w-5 h-5 text-white" />
                  )}
                </div>

                <h3 className="font-display text-xl font-bold text-gray-900 mb-1">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-2xl font-bold text-gray-900">
                    {plan.price === 0 ? 'Gratis' : formatCurrency(plan.price)}
                  </span>
                  {plan.price > 0 && (
                    <span className="text-sm text-gray-400 ml-1">/{plan.period.replace('per ', '')}</span>
                  )}
                </div>

                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                      <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handlePilih(plan.id)}
                  disabled={isCurrent || plan.id === 'FREE'}
                  className={cn(
                    'w-full py-2.5 rounded-xl text-sm font-medium transition-all',
                    isCurrent
                      ? 'bg-gray-100 text-gray-400 cursor-default'
                      : plan.popular
                      ? 'bg-brand-500 text-white hover:bg-brand-600'
                      : plan.id === 'PRO'
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'btn-secondary'
                  )}
                >
                  {isCurrent ? 'Paket Saat Ini' : plan.id === 'FREE' ? 'Paket Default' : `Pilih ${plan.name}`}
                </button>
              </div>
            )
          })}
        </div>

        <p className="text-center text-sm text-gray-400 mt-8">
          Semua paket berbayar dilindungi oleh garansi uang kembali 7 hari.
          Butuh bantuan? Hubungi support kami.
        </p>
      </div>

      {/* ── Modal Pembayaran ─────────────────────────────────────────── */}
      {showModal && planInfo && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-display text-lg font-bold">
                {step === 'method' && 'Pilih Metode Pembayaran'}
                {step === 'confirm' && 'Konfirmasi Pembayaran'}
                {step === 'processing' && 'Memproses Pembayaran'}
              </h3>
              {step !== 'processing' && (
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="p-5">
              {/* Ringkasan paket */}
              <div className="bg-gray-50 rounded-xl p-4 mb-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Paket dipilih</p>
                    <p className="font-bold text-gray-900">{planInfo.name}</p>
                    <p className="text-xs text-gray-400">{planInfo.period}</p>
                  </div>
                  <p className="text-xl font-bold text-brand-600">{formatCurrency(planInfo.price)}</p>
                </div>
              </div>

              {/* Step: Pilih metode */}
              {step === 'method' && (
                <>
                  <p className="text-sm font-medium text-gray-700 mb-3">Metode Pembayaran</p>
                  <div className="space-y-2 mb-5">
                    {PAYMENT_METHODS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setSelectedMethod(m.id)}
                        className={cn(
                          'w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors',
                          selectedMethod === m.id
                            ? 'border-brand-500 bg-brand-50 text-brand-700'
                            : 'border-gray-200 hover:border-gray-300'
                        )}
                      >
                        <m.icon className="w-5 h-5" />
                        <span className="text-sm font-medium">{m.label}</span>
                        {selectedMethod === m.id && (
                          <Check className="w-4 h-4 ml-auto text-brand-500" />
                        )}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={handleCheckout}
                    disabled={loading}
                    className="btn-primary w-full justify-center"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    {loading ? 'Membuat Transaksi...' : 'Lanjutkan'}
                  </button>
                </>
              )}

              {/* Step: Konfirmasi */}
              {step === 'confirm' && checkout && (
                <>
                  <div className="space-y-2 mb-5 text-sm">
                    <div className="flex justify-between text-gray-600">
                      <span>ID Transaksi</span>
                      <span className="font-mono text-gray-800">#{checkout.payment?.id}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Metode</span>
                      <span className="font-medium text-gray-800">
                        {PAYMENT_METHODS.find(m => m.id === selectedMethod)?.label}
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-600 pt-2 border-t border-gray-100">
                      <span className="font-semibold">Total</span>
                      <span className="font-bold text-gray-900">{formatCurrency(planInfo.price)}</span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setStep('method')} className="btn-secondary flex-1">
                      Kembali
                    </button>
                    <button onClick={handleBayar} disabled={loading} className="btn-primary flex-1 justify-center">
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      {loading ? 'Memproses...' : 'Bayar Sekarang'}
                    </button>
                  </div>
                </>
              )}

              {/* Step: Processing */}
              {step === 'processing' && (
                <div className="text-center py-6">
                  <Loader2 className="w-10 h-10 animate-spin text-brand-500 mx-auto mb-3" />
                  <p className="font-medium text-gray-800">Memproses pembayaran...</p>
                  <p className="text-sm text-gray-400 mt-1">Mohon tunggu sebentar</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
