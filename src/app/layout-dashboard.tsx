'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { getUser, clearAuth, isAdmin } from '@/lib/auth'
import { User } from '@/types'
import {
  ChefHat, LayoutDashboard, BookOpen, Heart, CreditCard,
  LogOut, Menu, X, Users, Tag, Star
} from 'lucide-react'
import { cn } from '@/lib/utils'

const userNav = [
  { href: '/resep', label: 'Resep', icon: BookOpen },
  { href: '/favorit', label: 'Favorit', icon: Heart },
  { href: '/ulasan', label: 'Ulasan Saya', icon: Star },
  { href: '/langganan', label: 'Langganan', icon: CreditCard },
]

const adminNav = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/resep', label: 'Kelola Resep', icon: BookOpen },
  { href: '/admin/kategori', label: 'Kelola Kategori', icon: Tag },
  { href: '/admin/pengguna', label: 'Pengguna', icon: Users },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const syncUser = () => {
      const u = getUser()

      if (!u) {
        setUser(null)
        router.push('/login')
        return
      }

      setUser(u)
    }

    syncUser()

    const handleAuthUpdate = () => {
      syncUser()
    }

    window.addEventListener('auth-updated', handleAuthUpdate)

    return () => {
      window.removeEventListener('auth-updated', handleAuthUpdate)
    }
  }, [router])

  function handleLogout() {
    clearAuth()
    router.push('/login')
  }

  const nav = isAdmin() ? adminNav : userNav

  if (!user) return null

  return (
    <div className="min-h-screen flex bg-surface">
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        'fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-100',
        'flex flex-col transition-transform duration-300',
        open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-gray-100">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <ChefHat className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-gray-900">Kuliner</span>
          <button
            onClick={() => setOpen(false)}
            className="ml-auto lg:hidden text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User info */}
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center mb-2">
            <span className="text-brand-700 font-bold text-sm">{user.name[0]?.toUpperCase()}</span>
          </div>
          <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
          <p className="text-xs text-gray-400 truncate">{user.email}</p>
          <span className={cn(
            'badge mt-1.5',
            user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-brand-100 text-brand-700'
          )}>
            {user.role}
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                pathname === href
                  ? 'bg-brand-50 text-brand-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
              text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center px-4 lg:px-6 gap-4">
          <button
            onClick={() => setOpen(true)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              className="text-sm text-gray-400 hover:text-brand-500 transition-colors"
            >
              Lihat Website
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-3 py-2 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  )
}
