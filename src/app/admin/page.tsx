'use client'

import { useEffect, useState } from 'react'
import { recipesApi, categoriesApi, usersApi } from '@/lib/api'
import DashboardLayout from '@/app/layout-dashboard'
import { BookOpen, Tag, Users, Star } from 'lucide-react'
import Link from 'next/link'

export default function AdminPage() {
  const [stats, setStats] = useState({ recipes: 0, categories: 0, users: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      recipesApi.getAll(),
      categoriesApi.getAll(),
      usersApi.getAll(),
    ]).then(([r, c, u]) => {
      setStats({ recipes: r.data.length, categories: c.data.length, users: u.data.length })
    }).finally(() => setLoading(false))
  }, [])

  const cards = [
    { label: 'Total Resep', value: stats.recipes, icon: BookOpen, color: 'bg-orange-50 text-orange-600', href: '/admin/resep' },
    { label: 'Kategori', value: stats.categories, icon: Tag, color: 'bg-blue-50 text-blue-600', href: '/admin/kategori' },
    { label: 'Pengguna', value: stats.users, icon: Users, color: 'bg-green-50 text-green-600', href: '/admin/pengguna' },
  ]

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-gray-900">Dashboard Admin</h1>
          <p className="text-gray-400 text-sm mt-0.5">Kelola konten dan pengguna aplikasi</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {cards.map(({ label, value, icon: Icon, color, href }) => (
            <Link key={label} href={href} className="card p-5 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {loading ? '—' : value}
              </p>
              <p className="text-sm text-gray-400 mt-0.5">{label}</p>
            </Link>
          ))}
        </div>

        <div className="card p-5">
          <h2 className="font-display text-lg font-bold text-gray-900 mb-4">Aksi Cepat</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link href="/admin/resep" className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-brand-300 hover:bg-brand-50 transition-colors">
              <BookOpen className="w-5 h-5 text-brand-500" />
              <div>
                <p className="text-sm font-medium text-gray-800">Tambah Resep Baru</p>
                <p className="text-xs text-gray-400">Buat dan publikasikan resep</p>
              </div>
            </Link>
            <Link href="/admin/kategori" className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 hover:border-blue-300 hover:bg-blue-50 transition-colors">
              <Tag className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-gray-800">Kelola Kategori</p>
                <p className="text-xs text-gray-400">Tambah atau edit kategori resep</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
