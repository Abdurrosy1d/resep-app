'use client'

import { useEffect, useState } from 'react'
import { reviewsApi } from '@/lib/api'
import { Review } from '@/types'
import DashboardLayout from '@/app/layout-dashboard'
import { Star, MessageSquare } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { cn } from '@/lib/utils'
import Link from 'next/link'

export default function UlasanPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    reviewsApi.getMyReviews()
      .then((res) => setReviews(res.data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-gray-900">Ulasan Saya</h1>
          <p className="text-gray-400 text-sm mt-0.5">{reviews.length} ulasan diberikan</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Belum ada ulasan</p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Link href={`/resep/${rev.recipeId}`} className="font-medium text-gray-900 hover:text-brand-500 transition-colors">
                      Resep #{rev.recipeId}
                    </Link>
                    <div className="flex items-center gap-1 mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={cn('w-3.5 h-3.5', i < rev.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200')} />
                      ))}
                      <span className="text-xs text-gray-400 ml-1">{rev.rating}/5</span>
                    </div>
                    {rev.comment && <p className="text-sm text-gray-500 mt-1.5">{rev.comment}</p>}
                  </div>
                  <span className="text-xs text-gray-300 flex-shrink-0">{formatDate(rev.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
