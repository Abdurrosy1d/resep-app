'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { authApi } from '@/lib/api'
import { saveAuth } from '@/lib/auth'
import { getErrorMessage } from '@/lib/utils'
import { ChefHat, Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authApi.login(form.email, form.password)
      const { accessToken, user } = res.data
      saveAuth(accessToken, user)
      toast.success(`Selamat datang, ${user.name}!`)
      router.push(user.role === 'ADMIN' ? '/admin' : '/resep')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left decoration */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-400 to-brand-600 items-center justify-center p-12">
        <div className="text-white text-center">
          <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6 backdrop-blur-sm">
            <ChefHat className="w-10 h-10 text-white" />
          </div>
          <h1 className="font-display text-4xl font-bold mb-3">Kuliner Nusantara</h1>
          <p className="text-brand-100 text-lg">Masak dengan cinta, sajikan dengan bangga</p>
        </div>
      </div>

      {/* Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
              <ChefHat className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg">Kuliner</span>
          </div>

          <h2 className="font-display text-3xl font-bold text-gray-900 mb-1">Masuk</h2>
          <p className="text-gray-500 text-sm mb-8">
            Belum punya akun?{' '}
            <Link href="/register" className="text-brand-500 font-medium hover:underline">
              Daftar di sini
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                className="input-field"
                placeholder="kamu@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={show ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="Password kamu"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Masuk...' : 'Masuk'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-gray-50 rounded-xl text-xs text-gray-500">
            <p className="font-medium mb-1">Demo Admin:</p>
            <p>Email: admin@uklrecipe.com</p>
            <p>Password: Admin12345</p>
          </div>

          <p className="mt-6 text-center">
            <Link href="/" className="text-sm text-gray-400 hover:text-gray-600">
              ← Kembali ke beranda
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
