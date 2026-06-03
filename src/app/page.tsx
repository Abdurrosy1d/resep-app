'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { recipesApi, categoriesApi } from '@/lib/api'
import { isLoggedIn, isAdmin } from '@/lib/auth'
import { Recipe, Category } from '@/types'
import RecipeCard from '@/components/recipe/RecipeCard'
import { ChefHat, Search, Star, Users, BookOpen, ArrowRight, Flame } from 'lucide-react'

export default function HomePage() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const loggedIn = isLoggedIn()

  useEffect(() => {
    Promise.all([recipesApi.getAll(), categoriesApi.getAll()])
      .then(([rRes, cRes]) => {
        // API bisa mengembalikan array langsung atau dibungkus dalam { data: [] }
        const recipeList = Array.isArray(rRes.data) ? rRes.data : (rRes.data?.data ?? rRes.data?.recipes ?? [])
        const categoryList = Array.isArray(cRes.data) ? cRes.data : (cRes.data?.data ?? cRes.data?.categories ?? [])
        setRecipes(recipeList)
        setCategories(categoryList)
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = recipes.filter((r) => {
    const q = search.toLowerCase()
    return (
      (r.title ?? '').toLowerCase().includes(q) ||
      (r.description ?? '').toLowerCase().includes(q)
    )
  })

  const topRated = [...recipes].sort((a, b) => b.averageRating - a.averageRating).slice(0, 3)

  return (
    <div className="min-h-screen">
      {/* ── Navbar ─────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg text-gray-900">Kuliner</span>
          </Link>
          <div className="flex items-center gap-3">
            {loggedIn ? (
              <Link
                href={isAdmin() ? '/admin' : '/resep'}
                className="btn-primary"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="btn-secondary text-sm">Masuk</Link>
                <Link href="/register" className="btn-primary text-sm">Daftar</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-brand-50 via-orange-50 to-amber-50 overflow-hidden">
        <div className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, #fdba74 0%, transparent 50%),
                              radial-gradient(circle at 80% 20%, #fca5a5 0%, transparent 50%)`
          }}
        />
        <div className="relative max-w-6xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-brand-100 text-brand-700 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
            <Flame className="w-4 h-4" />
            Resep Kuliner Nusantara
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-bold text-gray-900 mb-4 leading-tight">
            Masak dengan Cinta,<br />
            <span className="text-brand-500">Sajikan dengan Bangga</span>
          </h1>
          <p className="text-gray-500 text-lg mb-8 max-w-xl mx-auto">
            Temukan ribuan resep masakan Indonesia terbaik, mulai dari masakan rumahan hingga hidangan spesial.
          </p>

          {/* Search */}
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari resep favoritmu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-white bg-white shadow-lg
                text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-10 text-sm text-gray-500">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-brand-500" />
              <span>{recipes.length} Resep</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-brand-500" />
              <span>Komunitas Aktif</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-brand-500" />
              <span>Rating Terpercaya</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-10">
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-4">Kategori</h2>
          <div className="flex gap-3 flex-wrap">
            {categories.map((cat) => (
              <span
                key={cat.id}
                className="px-4 py-2 rounded-full bg-white border border-gray-200 text-sm font-medium text-gray-700
                  hover:border-brand-400 hover:text-brand-600 cursor-pointer transition-colors"
              >
                {cat.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* ── Top Rated ──────────────────────────────────────────────── */}
      {topRated.length > 0 && !search && (
        <section className="max-w-6xl mx-auto px-4 pb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-bold text-gray-900">⭐ Rating Tertinggi</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topRated.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </section>
      )}

      {/* ── All Recipes ────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-bold text-gray-900">
            {search ? `Hasil pencarian "${search}"` : 'Semua Resep'}
          </h2>
          <span className="text-sm text-gray-400">{filtered.length} resep</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton h-44 w-full" />
                <div className="p-4 space-y-2">
                  <div className="skeleton h-5 w-3/4" />
                  <div className="skeleton h-4 w-full" />
                  <div className="skeleton h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Resep tidak ditemukan</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {filtered.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}
      </section>

      {/* ── CTA ────────────────────────────────────────────────────── */}
      {!loggedIn && (
        <section className="bg-brand-500 py-16">
          <div className="max-w-2xl mx-auto px-4 text-center text-white">
            <h2 className="font-display text-3xl font-bold mb-3">Bergabung Sekarang</h2>
            <p className="text-brand-100 mb-6">Simpan resep favorit, beri rating, dan nikmati fitur premium.</p>
            <Link href="/register" className="inline-flex items-center gap-2 bg-white text-brand-600 font-medium px-6 py-3 rounded-xl hover:bg-brand-50 transition-colors">
              Daftar Gratis <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        <p>© 2026 Kuliner Nusantara. Dibuat dengan ❤️ untuk para pecinta masak.</p>
      </footer>
    </div>
  )
}
