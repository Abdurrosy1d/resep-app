# Kuliner Nusantara — Frontend (Next.js)

Frontend web resep online yang dibangun dengan **Next.js 14 App Router**, **Tailwind CSS**, dan terintegrasi dengan backend API UKL Kuliner.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Bahasa:** TypeScript
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Auth:** JWT via js-cookie
- **Toast:** react-hot-toast
- **Icons:** lucide-react
- **Font:** Playfair Display + DM Sans (Google Fonts)

## Fitur

### Publik (tanpa login)
- Landing page dengan daftar resep dan pencarian
- Filter resep berdasarkan kategori
- Lihat detail resep

### User (setelah login)
- Jelajahi semua resep dengan filter dan pencarian
- Lihat detail resep lengkap (bahan + cara memasak)
- Tambah/hapus favorit
- Beri rating dan ulasan (buat, edit, hapus)
- Lihat semua ulasan sendiri
- Halaman langganan (FREE / BASIC / PRO)
- Checkout pembayaran simulasi dan riwayat transaksi
- Konfirmasi status pembayaran demo dari UI

### Admin
- Dashboard statistik (jumlah resep, kategori, pengguna)
- Kelola resep (CRUD lengkap)
- Kelola kategori (CRUD lengkap)
- Lihat daftar pengguna

## Cara Menjalankan

### 1. Install dependensi

```bash
npm install
```

### 2. Buat file `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

Sesuaikan dengan URL backend yang sedang berjalan.

### 3. Pastikan backend sudah berjalan

Backend harus berjalan di `http://localhost:3000` (atau sesuai `.env.local`).

### 4. Jalankan development server

```bash
npm run dev
```

Buka [http://localhost:3001](http://localhost:3001) di browser.

### 5. Build production

```bash
npm run build
npm start
```

## Struktur Project

```
src/
  app/
    page.tsx              # Landing page (publik)
    login/page.tsx        # Halaman login
    register/page.tsx     # Halaman register
    resep/
      page.tsx            # Daftar resep (user)
      [id]/page.tsx       # Detail resep + ulasan
    favorit/page.tsx      # Favorit user
    ulasan/page.tsx       # Ulasan saya
    langganan/page.tsx    # Halaman langganan/subscription
    admin/
      page.tsx            # Dashboard admin
      resep/page.tsx      # Kelola resep
      kategori/page.tsx   # Kelola kategori
      pengguna/page.tsx   # Daftar pengguna
    layout.tsx            # Root layout
    layout-dashboard.tsx  # Layout sidebar dashboard
    globals.css
  components/
    recipe/
      RecipeCard.tsx      # Komponen kartu resep
  lib/
    api.ts               # Axios client + semua API calls
    auth.ts              # Auth utilities (save/get/clear token)
    utils.ts             # Helper functions
    subscription.ts      # Data paket langganan
  types/
    index.ts             # TypeScript interfaces
```

## Endpoint API yang Digunakan

| Method | Endpoint | Keterangan |
|--------|----------|------------|
| POST | `/auth/login` | Login |
| POST | `/auth/register` | Register |
| GET | `/users/me` | Profil saya |
| GET | `/users` | Semua user (admin) |
| GET | `/recipes` | Semua resep |
| GET | `/recipes/:id` | Detail resep |
| POST | `/recipes` | Tambah resep (admin) |
| PATCH | `/recipes/:id` | Edit resep (admin) |
| DELETE | `/recipes/:id` | Hapus resep (admin) |
| GET | `/categories` | Semua kategori |
| POST | `/categories` | Tambah kategori (admin) |
| PATCH | `/categories/:id` | Edit kategori (admin) |
| DELETE | `/categories/:id` | Hapus kategori (admin) |
| GET | `/favorites` | Favorit saya |
| POST | `/favorites/:recipeId` | Tambah favorit |
| DELETE | `/favorites/:recipeId` | Hapus favorit |
| GET | `/reviews/me` | Ulasan saya |
| GET | `/reviews/recipe/:id` | Ulasan per resep |
| POST | `/reviews/recipe/:id` | Buat ulasan |
| PATCH | `/reviews/recipe/:id` | Edit ulasan |
| DELETE | `/reviews/recipe/:id` | Hapus ulasan |
| GET | `/subscriptions/plans` | Daftar paket langganan |
| GET | `/subscriptions/me` | Status langganan saya |
| POST | `/subscriptions/checkout` | Buat checkout paket |
| GET | `/payments/me` | Riwayat pembayaran saya |
| POST | `/payments/notification` | Simulasi konfirmasi pembayaran |

## Akun Default

```
Admin:
  Email: admin@uklrecipe.com
  Password: Admin12345
```

## Catatan

- Token JWT disimpan di Cookie (expires 1 hari)
- Route `/admin/*` otomatis redirect ke `/login` jika belum login
- Fitur pembayaran subscription sudah terhubung ke endpoint backend dan masih memakai checkout simulasi
