'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { recipesApi, favoritesApi, reviewsApi } from '@/lib/api'
import { Recipe, Review } from '@/types'
import DashboardLayout from '@/app/layout-dashboard'
import { difficultyLabel, difficultyColor, formatDate, getErrorMessage } from '@/lib/utils'
import {
  Clock, Users, Star, Heart, ArrowLeft, Loader2, Send, Trash2, Lock, Crown
} from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import { getUser, isAdmin } from '@/lib/auth'
import Link from 'next/link'

export default function RecipeDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const currentUser = getUser()
  const isAdminUser = isAdmin()

  // Cek apakah user FREE (tidak berlangganan)
  const isFreeUser =
    !isAdminUser && (!currentUser?.subscriptionPlan || currentUser.subscriptionPlan === 'FREE')

  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [isFav, setIsFav] = useState(false)
  const [myReview, setMyReview] = useState<Review | null>(null)
  const [form, setForm] = useState({ rating: 5, comment: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id) return
    const recipeId = Number(id)
    Promise.all([
      recipesApi.getOne(recipeId),
      reviewsApi.getByRecipe(recipeId),
      favoritesApi.getAll(),
    ]).then(([rRes, revRes, fRes]) => {
      setRecipe(rRes.data)
      setReviews(revRes.data)
      const favIds = new Set<number>(fRes.data.map((f: { recipeId: number }) => f.recipeId))
      setIsFav(favIds.has(recipeId))
      const mine = revRes.data.find((r: Review) => r.userId === currentUser?.id)
      if (mine) {
        setMyReview(mine)
        setForm({ rating: mine.rating, comment: mine.comment ?? '' })
      }
    }).finally(() => setLoading(false))
  }, [id])

  async function toggleFav() {
    if (!recipe) return
    try {
      if (isFav) {
        await favoritesApi.remove(recipe.id)
        setIsFav(false)
        toast.success('Dihapus dari favorit')
      } else {
        // Admin tidak dibatasi paket langganan.
        await favoritesApi.add(recipe.id)
        setIsFav(true)
        toast.success('Ditambahkan ke favorit')
      }
    } catch {
      toast.error('Gagal memperbarui favorit')
    }
  }

  async function submitReview() {
    if (!recipe) return
    setSubmitting(true)
    try {
      if (myReview) {
        const res = await reviewsApi.update(recipe.id, form)
        setMyReview(res.data)
        toast.success('Ulasan diperbarui')
      } else {
        const res = await reviewsApi.create(recipe.id, form)
        setMyReview(res.data)
        setReviews((prev) => [res.data, ...prev])
        toast.success('Ulasan dikirim')
      }
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function deleteReview() {
    if (!recipe || !myReview) return
    try {
      await reviewsApi.delete(recipe.id)
      setMyReview(null)
      setReviews((prev) => prev.filter((r) => r.id !== myReview.id))
      setForm({ rating: 5, comment: '' })
      toast.success('Ulasan dihapus')
    } catch {
      toast.error('Gagal menghapus ulasan')
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
        </div>
      </DashboardLayout>
    )
  }

  if (!recipe) return null

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-400 hover:text-gray-700 mb-4 text-sm"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali
        </button>

        {/* Banner upgrade hanya untuk user non-admin FREE */}
        {isFreeUser && (
          <div className="bg-gradient-to-r from-brand-500 to-orange-400 rounded-2xl p-4 mb-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-white">
              <Crown className="w-6 h-6 flex-shrink-0" />
              <div>
                <p className="font-semibold text-sm">Akses terbatas — Paket Gratis</p>
                <p className="text-xs text-white/80">Upgrade untuk lihat bahan & cara memasak lengkap</p>
              </div>
            </div>
            <Link
              href="/langganan"
              className="flex-shrink-0 bg-white text-brand-600 text-xs font-bold px-4 py-2 rounded-xl hover:bg-brand-50 transition-colors"
            >
              Upgrade
            </Link>
          </div>
        )}

        {/* Header */}
        <div className="card overflow-hidden mb-6">
          {recipe.imageUrl && (
            <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-64 object-cover" />
          )}
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  {recipe.category && (
                    <span className="badge bg-brand-50 text-brand-600">{recipe.category.name}</span>
                  )}
                  <span className={cn('badge', difficultyColor(recipe.difficulty))}>
                    {difficultyLabel(recipe.difficulty)}
                  </span>
                </div>
                <h1 className="font-display text-2xl font-bold text-gray-900">{recipe.title}</h1>
                <p className="text-gray-500 mt-1">{recipe.description}</p>
              </div>
              <button
                onClick={toggleFav}
                className={cn(
                  'p-2.5 rounded-xl border transition-colors flex-shrink-0',
                  isFav ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-gray-200 text-gray-400 hover:text-red-400'
                )}
              >
                <Heart className={cn('w-5 h-5', isFav && 'fill-current')} />
              </button>
            </div>

            <div className="flex items-center gap-5 mt-4 text-sm text-gray-500">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> {recipe.cookingTime} menit
              </div>
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4" /> {recipe.servings} porsi
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                {recipe.averageRating.toFixed(1)} ({recipe.ratingCount} ulasan)
              </div>
            </div>
          </div>
        </div>

        {/* Bahan & Cara Memasak */}
        {isFreeUser ? (
          /* ── Terkunci untuk user FREE ── */
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            {['Bahan-bahan', 'Cara Memasak'].map((title) => (
              <div key={title} className="card p-5 relative overflow-hidden">
                {/* Konten blur di belakang */}
                <h2 className="font-display text-lg font-bold text-gray-900 mb-3">{title}</h2>
                <div className="text-sm text-gray-300 select-none blur-sm leading-relaxed">
                  Lorem ipsum dolor sit amet consectetur adipiscing elit. Sed do eiusmod tempor
                  incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam quis nostrud
                  exercitation ullamco laboris nisi ut aliquip ex ea commodo.
                </div>
                {/* Overlay kunci */}
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm rounded-2xl">
                  <Lock className="w-8 h-8 text-gray-400 mb-2" />
                  <p className="text-sm font-semibold text-gray-700 mb-1">Konten Terkunci</p>
                  <p className="text-xs text-gray-400 mb-3 text-center px-4">
                    Upgrade ke paket Basic atau Pro untuk akses penuh
                  </p>
                  <Link href="/langganan" className="btn-primary text-xs px-4 py-2">
                    <Crown className="w-3.5 h-3.5" /> Upgrade Sekarang
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* ── Konten penuh untuk subscriber ── */
          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div className="card p-5">
              <h2 className="font-display text-lg font-bold text-gray-900 mb-3">Bahan-bahan</h2>
              <div className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                {recipe.ingredients}
              </div>
            </div>
            <div className="card p-5">
              <h2 className="font-display text-lg font-bold text-gray-900 mb-3">Cara Memasak</h2>
              <div className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                {recipe.instructions}
              </div>
            </div>
          </div>
        )}

        {/* Ulasan */}
        <div className="card p-5">
          <h2 className="font-display text-lg font-bold text-gray-900 mb-4">Ulasan</h2>

          {/* Form tulis ulasan — hanya untuk subscriber */}
          {isFreeUser ? (
            <div className="bg-gray-50 rounded-xl p-4 mb-5 text-center">
              <Lock className="w-6 h-6 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500 mb-3">
                Upgrade untuk menulis ulasan dan berinteraksi dengan komunitas
              </p>
              <Link href="/langganan" className="btn-primary text-sm inline-flex">
                <Crown className="w-4 h-4" /> Upgrade Sekarang
              </Link>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl p-4 mb-5">
              <p className="text-sm font-medium text-gray-700 mb-3">
                {myReview ? 'Perbarui ulasanmu' : 'Tulis ulasanmu'}
              </p>
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    onClick={() => setForm({ ...form, rating: n })}
                    className={cn('w-7 h-7', n <= form.rating ? 'text-yellow-400' : 'text-gray-300')}
                  >
                    <Star className="w-full h-full fill-current" />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                placeholder="Bagikan pengalamanmu memasak resep ini..."
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
                className="input-field resize-none mb-3"
              />
              <div className="flex gap-2">
                <button onClick={submitReview} disabled={submitting} className="btn-primary">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {myReview ? 'Perbarui' : 'Kirim'}
                </button>
                {myReview && (
                  <button onClick={deleteReview} className="btn-danger">
                    <Trash2 className="w-4 h-4" /> Hapus
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Daftar ulasan */}
          <div className="space-y-3">
            {reviews.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">Belum ada ulasan. Jadilah yang pertama!</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="flex gap-3 pb-3 border-b border-gray-100 last:border-0">
                  <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-brand-700 text-xs font-bold">
                      {rev.user?.name?.[0]?.toUpperCase() ?? 'U'}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-800">{rev.user?.name ?? 'User'}</span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={cn('w-3 h-3', i < rev.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200')} />
                        ))}
                      </div>
                    </div>
                    {rev.comment && <p className="text-sm text-gray-500 mt-0.5">{rev.comment}</p>}
                    <p className="text-xs text-gray-300 mt-1">{formatDate(rev.createdAt)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
