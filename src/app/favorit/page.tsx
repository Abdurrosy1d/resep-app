'use client'

import { useEffect, useState } from 'react'
import { favoritesApi } from '@/lib/api'
import { Favorite } from '@/types'
import DashboardLayout from '@/app/layout-dashboard'
import RecipeCard from '@/components/recipe/RecipeCard'
import { Heart } from 'lucide-react'
import toast from 'react-hot-toast'

export default function FavoritePage() {
  const [favorites, setFavorites] = useState<Favorite[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    favoritesApi.getAll()
      .then((res) => setFavorites(res.data))
      .finally(() => setLoading(false))
  }, [])

  async function removeFav(recipeId: number) {
    try {
      await favoritesApi.remove(recipeId)
      setFavorites((prev) => prev.filter((f) => f.recipeId !== recipeId))
      toast.success('Dihapus dari favorit')
    } catch {
      toast.error('Gagal menghapus favorit')
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-gray-900">Favorit Saya</h1>
          <p className="text-gray-400 text-sm mt-0.5">{favorites.length} resep tersimpan</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton h-44" />
                <div className="p-4 space-y-2">
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Heart className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Belum ada resep favorit</p>
            <p className="text-sm mt-1">Mulai jelajahi dan simpan resep yang kamu suka</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((fav) => (
              <RecipeCard
                key={fav.id}
                recipe={fav.recipe}
                isFavorited
                onToggleFavorite={() => removeFav(fav.recipeId)}
                showFavoriteBtn
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
