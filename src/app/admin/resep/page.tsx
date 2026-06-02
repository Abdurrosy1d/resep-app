'use client'

import { useEffect, useState } from 'react'
import { recipesApi, categoriesApi } from '@/lib/api'
import { Recipe, Category } from '@/types'
import DashboardLayout from '@/app/layout-dashboard'
import { Plus, Pencil, Trash2, X, Loader2, Clock, Users } from 'lucide-react'
import { cn, difficultyLabel, difficultyColor, getErrorMessage } from '@/lib/utils'
import toast from 'react-hot-toast'

const EMPTY_FORM = {
  title: '', description: '', ingredients: '', instructions: '',
  cookingTime: 30, servings: 4, difficulty: 'MEDIUM', categoryId: '', imageUrl: '',
}

export default function AdminResepPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Recipe | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchAll()
  }, [])

  async function fetchAll() {
    setLoading(true)
    try {
      const [rRes, cRes] = await Promise.all([recipesApi.getAll(), categoriesApi.getAll()])
      setRecipes(rRes.data)
      setCategories(cRes.data)
    } finally {
      setLoading(false)
    }
  }

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
  }

  function openEdit(recipe: Recipe) {
    setEditing(recipe)
    setForm({
      title: recipe.title,
      description: recipe.description,
      ingredients: recipe.ingredients,
      instructions: recipe.instructions,
      cookingTime: recipe.cookingTime,
      servings: recipe.servings,
      difficulty: recipe.difficulty,
      categoryId: String(recipe.categoryId),
      imageUrl: recipe.imageUrl ?? '',
    })
    setShowForm(true)
  }

  async function handleSave() {
    setSaving(true)
    try {
      const payload = { ...form, cookingTime: Number(form.cookingTime), servings: Number(form.servings), categoryId: Number(form.categoryId) }
      if (editing) {
        await recipesApi.update(editing.id, payload)
        toast.success('Resep diperbarui')
      } else {
        await recipesApi.create(payload)
        toast.success('Resep ditambahkan')
      }
      setShowForm(false)
      fetchAll()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Yakin ingin menghapus resep ini?')) return
    try {
      await recipesApi.delete(id)
      setRecipes((prev) => prev.filter((r) => r.id !== id))
      toast.success('Resep dihapus')
    } catch {
      toast.error('Gagal menghapus resep')
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">Kelola Resep</h1>
            <p className="text-gray-400 text-sm mt-0.5">{recipes.length} resep terdaftar</p>
          </div>
          <button onClick={openCreate} className="btn-primary">
            <Plus className="w-4 h-4" /> Tambah Resep
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
          </div>
        ) : (
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60">
                  <th className="text-left px-4 py-3 text-gray-500 font-medium">Judul</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium hidden md:table-cell">Kategori</th>
                  <th className="text-left px-4 py-3 text-gray-500 font-medium hidden sm:table-cell">Kesulitan</th>
                  <th className="text-right px-4 py-3 text-gray-500 font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {recipes.map((recipe) => (
                  <tr key={recipe.id} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{recipe.title}</p>
                      <p className="text-xs text-gray-400 flex items-center gap-2 mt-0.5">
                        <Clock className="w-3 h-3" />{recipe.cookingTime} menit
                        <Users className="w-3 h-3 ml-1" />{recipe.servings} porsi
                      </p>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-gray-500">{recipe.category?.name ?? '-'}</span>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className={cn('badge', difficultyColor(recipe.difficulty))}>
                        {difficultyLabel(recipe.difficulty)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => openEdit(recipe)} className="p-1.5 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(recipe.id)} className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal Form */}
        {showForm && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h3 className="font-display text-lg font-bold">{editing ? 'Edit Resep' : 'Tambah Resep'}</h3>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Judul Resep</label>
                    <input className="input-field" placeholder="Nama resep" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Deskripsi</label>
                    <textarea rows={2} className="input-field resize-none" placeholder="Deskripsi singkat" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Kategori</label>
                    <select className="input-field" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                      <option value="">Pilih kategori</option>
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Tingkat Kesulitan</label>
                    <select className="input-field" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                      <option value="EASY">Mudah</option>
                      <option value="MEDIUM">Sedang</option>
                      <option value="HARD">Sulit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Waktu Memasak (menit)</label>
                    <input type="number" className="input-field" value={form.cookingTime} onChange={(e) => setForm({ ...form, cookingTime: Number(e.target.value) })} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Porsi</label>
                    <input type="number" className="input-field" value={form.servings} onChange={(e) => setForm({ ...form, servings: Number(e.target.value) })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">URL Gambar (opsional)</label>
                    <input className="input-field" placeholder="https://..." value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Bahan-bahan</label>
                    <textarea rows={4} className="input-field resize-none" placeholder="Satu bahan per baris..." value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Cara Memasak</label>
                    <textarea rows={5} className="input-field resize-none" placeholder="Langkah demi langkah..." value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 p-5 border-t border-gray-100">
                <button onClick={() => setShowForm(false)} className="btn-secondary">Batal</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {saving ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
