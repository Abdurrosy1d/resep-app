'use client'

import { useEffect, useState } from 'react'
import DashboardLayout from '@/app/layout-dashboard'
import { SUBSCRIPTION_PLANS } from '@/lib/subscription'
import { paymentsApi, subscriptionsApi } from '@/lib/api'
import { getToken, getUser, saveAuth } from '@/lib/auth'
import { cn, formatCurrency, formatDate, getErrorMessage } from '@/lib/utils'
import {
  PaymentStatus,
  PaymentTransaction,
  SubscriptionMeResponse,
  SubscriptionPlan,
  SubscriptionStatus,
} from '@/types'
import {
  AlertCircle,
  Check,
  Clock3,
  CreditCard,
  Crown,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react'
import toast from 'react-hot-toast'

const subscriptionStatusMeta: Record<
  SubscriptionStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: 'Menunggu pembayaran',
    className: 'bg-amber-100 text-amber-700',
  },
  ACTIVE: {
    label: 'Aktif',
    className: 'bg-emerald-100 text-emerald-700',
  },
  EXPIRED: {
    label: 'Kedaluwarsa',
    className: 'bg-slate-100 text-slate-600',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    className: 'bg-rose-100 text-rose-700',
  },
  FAILED: {
    label: 'Gagal',
    className: 'bg-red-100 text-red-700',
  },
}

const paymentStatusMeta: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: 'Pending',
    className: 'bg-amber-100 text-amber-700',
  },
  PAID: {
    label: 'Lunas',
    className: 'bg-emerald-100 text-emerald-700',
  },
  FAILED: {
    label: 'Gagal',
    className: 'bg-red-100 text-red-700',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    className: 'bg-rose-100 text-rose-700',
  },
  EXPIRED: {
    label: 'Kedaluwarsa',
    className: 'bg-slate-100 text-slate-600',
  },
}

function formatDateOrFallback(date?: string | null) {
  return date ? formatDate(date) : 'Selamanya'
}

export default function LanggananPage() {
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionMeResponse | null>(null)
  const [payments, setPayments] = useState<PaymentTransaction[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(null)
  const [lastCheckout, setLastCheckout] = useState<PaymentTransaction | null>(null)

  const currentUser = subscriptionData?.user ?? getUser()
  const activeSubscription = subscriptionData?.activeSubscription ?? null
  const latestSubscription = subscriptionData?.latestSubscription ?? null
  const currentPlanId =
    activeSubscription?.plan ??
    currentUser?.subscriptionPlan ??
    'FREE'
  const currentPlan =
    SUBSCRIPTION_PLANS.find((plan) => plan.id === currentPlanId) ??
    SUBSCRIPTION_PLANS[0]
  const latestPayment = payments[0] ?? null
  const pendingPayment =
    payments.find((payment) => payment.status === 'PENDING') ?? lastCheckout
  const currentStatus =
    activeSubscription?.status ??
    (pendingPayment?.status === 'PENDING'
      ? 'PENDING'
      : currentPlanId === 'FREE'
        ? 'ACTIVE'
        : latestSubscription?.status ?? 'EXPIRED')
  const currentExpiry =
    activeSubscription?.expiresAt ??
    currentUser?.subscriptionExpiry ??
    null

  async function loadData(silent = false) {
    if (silent) {
      setSyncing(true)
    } else {
      setLoading(true)
    }

    try {
      const [subscriptionRes, paymentRes] = await Promise.all([
        subscriptionsApi.getMe(),
        paymentsApi.getMyPayments(),
      ])

      setSubscriptionData(subscriptionRes.data)
      setPayments(
        [...paymentRes.data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
      )

      const token = getToken()
      if (token) {
        saveAuth(token, subscriptionRes.data.user)
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      if (silent) {
        setSyncing(false)
      } else {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  async function handleCheckout(plan: SubscriptionPlan) {
    if (plan === 'FREE') {
      return
    }

    setCheckoutPlan(plan)

    try {
      const response = await subscriptionsApi.checkout(plan)
      const payment = response.data.payment

      setLastCheckout(payment)
      toast.success(
        `${response.data.message} Buka halaman pembayaran untuk menyelesaikan transaksi.`
      )

      if (payment.paymentUrl && typeof window !== 'undefined') {
        window.open(payment.paymentUrl, '_blank', 'noopener,noreferrer')
      }

      await loadData(true)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setCheckoutPlan(null)
    }
  }

  async function handleMarkPaid(payment: PaymentTransaction) {
    setSyncing(true)

    try {
      await paymentsApi.notify({
        orderId: payment.orderId,
        status: 'PAID',
      })

      toast.success('Pembayaran berhasil dikonfirmasi.')
      setLastCheckout(null)
      await loadData(true)
    } catch (error) {
      toast.error(getErrorMessage(error))
      setSyncing(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex items-center gap-3 text-gray-500">
            <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
            <span>Memuat status langganan...</span>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-brand-500 to-orange-500 p-6 text-white shadow-xl">
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_30%),radial-gradient(circle_at_80%_10%,white_0,transparent_25%),radial-gradient(circle_at_50%_80%,white_0,transparent_20%)]" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-medium backdrop-blur">
                <ShieldCheck className="h-4 w-4" />
                Payment Center
              </div>
              <h1 className="mt-4 font-display text-3xl font-bold leading-tight md:text-4xl">
                Kelola langganan, checkout, dan riwayat pembayaran di satu tempat
              </h1>
              <p className="mt-3 max-w-xl text-sm text-brand-50/90 md:text-base">
                Pilih paket yang cocok untuk akunmu, buka halaman pembayaran simulasi,
                lalu konfirmasi statusnya dari sini. Cocok untuk demo alur payment gateway
                sebelum dipindah ke provider seperti Midtrans atau Xendit.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:w-[42rem]">
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                <p className="text-xs uppercase tracking-wide text-white/70">Paket Aktif</p>
                <p className="mt-2 text-xl font-semibold">{currentPlan.name}</p>
                <p className="text-sm text-white/80">
                  {currentPlan.price === 0 ? 'Gratis' : formatCurrency(currentPlan.price)}
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                <p className="text-xs uppercase tracking-wide text-white/70">Status</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-medium">
                    {currentStatus === 'ACTIVE' && currentPlanId === 'FREE'
                      ? 'Aktif Gratis'
                      : subscriptionStatusMeta[currentStatus].label}
                  </span>
                </div>
                <p className="mt-2 text-sm text-white/80">
                  Pembaruan mengikuti transaksi terbaru
                </p>
              </div>
              <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                <p className="text-xs uppercase tracking-wide text-white/70">Berlaku Sampai</p>
                <p className="mt-2 text-lg font-semibold">
                  {formatDateOrFallback(currentExpiry)}
                </p>
                <p className="text-sm text-white/80">
                  {latestPayment
                    ? `Transaksi terakhir: ${paymentStatusMeta[latestPayment.status].label}`
                    : 'Belum ada transaksi'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {currentStatus === 'PENDING' && pendingPayment?.status === 'PENDING' && (
          <section className="rounded-3xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 text-amber-500" />
                <div>
                  <p className="font-semibold text-amber-900">Pembayaran masih pending</p>
                  <p className="text-sm text-amber-800">
                    Order <span className="font-mono">{pendingPayment.orderId}</span> masih{' '}
                    {paymentStatusMeta[pendingPayment.status].label.toLowerCase()}. Buka
                    link pembayaran atau gunakan konfirmasi demo jika sudah selesai.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {pendingPayment.paymentUrl && (
                  <a
                    href={pendingPayment.paymentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary border-amber-200 bg-white text-amber-800 hover:bg-amber-100"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Buka Pembayaran
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleMarkPaid(pendingPayment)}
                  disabled={syncing}
                  className="btn-primary bg-amber-600 hover:bg-amber-700"
                >
                  {syncing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Konfirmasi Demo
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="grid gap-4 lg:grid-cols-3">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent =
              plan.id === 'FREE'
                ? currentPlanId === 'FREE'
                : activeSubscription?.plan === plan.id
            const isBusy = checkoutPlan === plan.id || (syncing && !isCurrent)

            return (
              <div
                key={plan.id}
                className={cn(
                  'card relative overflow-hidden p-6 transition-all',
                  plan.popular && 'ring-2 ring-brand-500',
                  isCurrent && 'border-brand-200 bg-brand-50/40 shadow-md'
                )}
              >
                {plan.popular && (
                  <div className="absolute right-0 top-0 rounded-bl-xl bg-brand-500 px-3 py-1 text-xs font-bold text-white">
                    Populer
                  </div>
                )}

                {isCurrent && (
                  <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <Check className="h-3.5 w-3.5" />
                    Paket Saat Ini
                  </div>
                )}

                <div
                  className={cn(
                    'mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br',
                    plan.color
                  )}
                >
                  {plan.id === 'PRO' ? (
                    <Crown className="h-5 w-5 text-white" />
                  ) : plan.id === 'BASIC' ? (
                    <Sparkles className="h-5 w-5 text-white" />
                  ) : (
                    <Wallet className="h-5 w-5 text-white" />
                  )}
                </div>

                <h3 className="font-display text-xl font-bold text-gray-900">{plan.name}</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {plan.price === 0 ? 'Paket default selamanya' : `${plan.period} billing`}
                </p>

                <div className="mt-4 flex items-end gap-2">
                  <span className="text-3xl font-bold text-gray-900">
                    {plan.price === 0 ? 'Gratis' : formatCurrency(plan.price)}
                  </span>
                  {plan.price > 0 && (
                    <span className="pb-1 text-sm text-gray-400">
                      /{plan.period.replace('per ', '')}
                    </span>
                  )}
                </div>

                <ul className="mt-5 space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-gray-600">
                      <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-500" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleCheckout(plan.id)}
                  disabled={isCurrent || plan.id === 'FREE' || isBusy}
                  className={cn(
                    'mt-6 w-full',
                    isCurrent
                      ? 'btn-secondary cursor-default bg-gray-100 text-gray-400'
                      : plan.popular
                        ? 'btn-primary'
                        : 'btn-secondary'
                  )}
                >
                  {isBusy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4" />
                  )}
                  {isCurrent
                    ? 'Paket Saat Ini'
                    : plan.id === 'FREE'
                      ? 'Paket Default'
                      : checkoutPlan === plan.id
                        ? 'Menyiapkan Checkout...'
                        : `Pilih ${plan.name}`}
                </button>
              </div>
            )
          })}
        </section>

        <section className="card p-6">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-gray-900">
                Riwayat Pembayaran
              </h2>
              <p className="text-sm text-gray-500">
                Semua transaksi checkout dan status pembayaran terbaru.
              </p>
            </div>

            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={syncing}
              className="btn-secondary"
            >
              {syncing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              Muat Ulang
            </button>
          </div>

          {payments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-8 text-center text-sm text-gray-500">
              Belum ada riwayat pembayaran. Checkout paket berbayar untuk membuat transaksi
              pertama.
            </div>
          ) : (
            <div className="space-y-3">
              {payments.map((payment) => (
                <div
                  key={payment.id}
                  className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-gray-900">
                          {payment.orderId}
                        </span>
                        <span
                          className={cn(
                            'badge',
                            paymentStatusMeta[payment.status].className
                          )}
                        >
                          {paymentStatusMeta[payment.status].label}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <Wallet className="h-4 w-4 text-brand-500" />
                          {payment.subscription?.plan ?? 'Subscription'}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock3 className="h-4 w-4 text-gray-400" />
                          {formatDate(payment.createdAt)}
                        </span>
                        <span className="font-medium text-gray-700">
                          {formatCurrency(payment.grossAmount)}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-gray-400">
                        Provider: {payment.provider}
                        {payment.paidAt ? ` | Dibayar: ${formatDate(payment.paidAt)}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {payment.paymentUrl && payment.status === 'PENDING' && (
                        <a
                          href={payment.paymentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Buka
                        </a>
                      )}

                      {payment.status === 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => handleMarkPaid(payment)}
                          disabled={syncing}
                          className="btn-primary"
                        >
                          {syncing ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                          Konfirmasi Demo
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-brand-100 bg-brand-50/60 p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-5 w-5 text-brand-500" />
              <div>
                <p className="font-semibold text-gray-900">Skenario demo payment</p>
                <p className="text-sm text-gray-600">
                  Checkout akan membuka payment URL simulasi. Setelah itu kamu bisa
                  menandai transaksi sebagai lunas untuk menguji alur update status.
                </p>
              </div>
            </div>

            <div className="text-sm text-gray-500">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-brand-600">
                <ShieldCheck className="h-4 w-4" />
                Aman untuk demo internal
              </span>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  )
}
