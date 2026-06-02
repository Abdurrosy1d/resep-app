'use client'

import DashboardLayout from '@/app/layout-dashboard'
import { SUBSCRIPTION_PLANS } from '@/lib/subscription'
import { formatCurrency } from '@/lib/utils'
import { getUser } from '@/lib/auth'
import { Check, Crown, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function LanggananPage() {
  const user = getUser()

  function handleSubscribe(planId: string) {
    if (planId === 'FREE') return
    toast.success(`Fitur pembayaran untuk paket ${planId} akan segera tersedia!`)
  }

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

        <div className="grid md:grid-cols-3 gap-5">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = user?.subscriptionPlan === plan.id || (!user?.subscriptionPlan && plan.id === 'FREE')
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

                {/* Gradient accent */}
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
                  onClick={() => handleSubscribe(plan.id)}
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
    </DashboardLayout>
  )
}
