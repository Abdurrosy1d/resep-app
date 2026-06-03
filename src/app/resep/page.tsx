'use client'

import { useEffect, useState } from 'react'
import { recipesApi, categoriesApi, favoritesApi } from '@/lib/api'
import { Recipe, Category } from '@/types'
import RecipeCard from '@/components/recipe/RecipeCard'
import DashboardLayout from '@/app/layout-dashboard'
import { Search, Filter, BookOpen } from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'
import { getUser, isAdmin } from '@/lib/auth'

export default function ResepPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [favorites, setFavorites] = useState<Set<number>>(new Set())
  const [search, setSearch] = useState('')
  const [selectedCat, setSelectedCat] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      recipesApi.getAll(),
      categoriesApi.getAll(),
      favoritesApi.getAll(),
    ]).then(([rRes, cRes, fRes]) => {
      const recipeList = Array.isArray(rRes.data) ? rRes.data : (rRes.data?.data ?? rRes.data?.recipes ?? [])
      const categoryList = Array.isArray(cRes.data) ? cRes.data : (cRes.data?.data ?? cRes.data?.categories ?? [])
      const favoriteList = Array.isArray(fRes.data) ? fRes.data : (fRes.data?.data ?? fRes.data?.favorites ?? [])
      setRecipes(recipeList)
      setCategories(categoryList)
      const favIds = new Set<number>(favoriteList.map((f: { recipeId: number }) => f.recipeId))
      setFavorites(favIds)
    }).finally(() => setLoading(false))
  }, [])

  async function toggleFavorite(recipeId: number) {
    try {
      if (favorites.has(recipeId)) {
        await favoritesApi.remove(recipeId)
        setFavorites((prev) => { const s = new Set(prev); s.delete(recipeId); return s })
        toast.success('Dihapus dari favorit')
      } else {
        // Batasi max 5 favorit untuk user FREE
        const user = getUser()
        const isFree = !isAdmin() && (!user?.subscriptionPlan || user.subscriptionPlan === 'FREE')
        if (isFree && favorites.size >= 5) {
          toast.error('Paket Gratis hanya bisa simpan 5 favorit. Upgrade untuk favorit tanpa batas!')
          return
        }
        await favoritesApi.add(recipeId)
        setFavorites((prev) => new Set(prev).add(recipeId))
        toast.success('Ditambahkan ke favorit')
      }
    } catch {
      toast.error('Gagal memperbarui favorit')
    }
  }

  const filtered = recipes.filter((r) => {
    const matchSearch = (r.title ?? '').toLowerCase().includes(search.toLowerCase())
    const matchCat = selectedCat ? r.categoryId === selectedCat : true
    return matchSearch && matchCat
  })

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">Jelajahi Resep</h1>
            <p className="text-gray-400 text-sm mt-0.5">{recipes.length} resep tersedia</p>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari resep..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setSelectedCat(null)}
              className={cn(
                'px-3 py-2 rounded-xl text-sm font-medium border transition-colors',
                !selectedCat
                  ? 'bg-brand-500 text-white border-brand-500'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300'
              )}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCat(cat.id === selectedCat ? null : cat.id)}
                className={cn(
                  'px-3 py-2 rounded-xl text-sm font-medium border transition-colors',
                  selectedCat === cat.id
                    ? 'bg-brand-500 text-white border-brand-500'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton h-44" />
                <div className="p-4 space-y-2">
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Tidak ada resep ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorited={favorites.has(recipe.id)}
                onToggleFavorite={() => toggleFavorite(recipe.id)}
                showFavoriteBtn
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
