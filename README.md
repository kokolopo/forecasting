# Forecasting App

Aplikasi web modern untuk peramalan (forecasting) penjualan produk menggunakan model ARIMA. Dibangun dengan fokus pada performa, skalabilitas, dan clean architecture.

## 🚀 Fitur Utama
- **Dashboard Analitik**: Visualisasi tren penjualan, distribusi produk, dan performa bisnis dengan chart interaktif.
- **Manajemen Produk**: CRUD produk dengan status aktif/inaktif dan filter pencarian yang cepat.
- **Manajemen Penjualan**: Pencatatan data penjualan secara real-time dan mass import via file Excel/CSV.
- **ARIMA Forecasting Engine**: Peramalan volume penjualan di masa depan menggunakan metode *AutoRegressive Integrated Moving Average* (ARIMA) murni dalam TypeScript.
- **Pelaporan**: Generate dan unduh laporan peramalan dan riwayat penjualan dalam format PDF maupun Excel.
- **Autentikasi & Keamanan**: Integrasi penuh dengan Supabase Auth (RLS Policies).
- **Dark Mode**: Dukungan mode terang dan gelap dengan transisi yang halus.

## 🛠️ Teknologi yang Digunakan
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Bahasa**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Komponen UI**: [Shadcn UI](https://ui.shadcn.com/) (menggunakan `@base-ui/react` primitives)
- **Database & Auth**: [Supabase](https://supabase.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Validasi Data**: [Zod](https://zod.dev/)
- **Testing**: [Jest](https://jestjs.io/) & Testing Library

## ⚙️ Prasyarat
- Node.js versi >= 18.14.0 (disarankan versi 20 atau 22 LTS)
- Akun Supabase (untuk database dan autentikasi)
- npm atau pnpm package manager

## 🚀 Panduan Instalasi

1. **Clone repositori**
   ```bash
   git clone <repository-url>
   cd forecasting
   ```

2. **Instal dependensi**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables**
   Buat file `.env.local` di direktori root aplikasi:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
   ```

4. **Jalankan Aplikasi Mode Pengembangan**
   ```bash
   npm run dev
   ```
   Akses `http://localhost:3000` di browser.

## 🧪 Pengujian (Testing)
Aplikasi dilengkapi dengan Unit Testing menggunakan Jest, khususnya untuk engine ARIMA dan form validation.
```bash
# Menjalankan seluruh test suite
npm run test
```

## 📦 Deployment ke Produksi
Proyek ini dioptimalkan untuk berjalan di Vercel:
1. Push kode ke GitHub.
2. Buat proyek baru di Vercel dan hubungkan dengan repositori GitHub.
3. Tambahkan environment variables `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di dashboard Vercel.
4. Deploy!

Aplikasi bisa juga dibuild secara lokal dengan:
```bash
npm run build
npm run start
```

## 📚 Arsitektur (Clean Architecture)
- **Presentation Layer**: Komponen React di `app/` dan `components/` untuk menangani antarmuka pengguna.
- **Application Layer**: Server Actions di `actions/` bertindak sebagai penghubung dan pemrosesan dari sisi server.
- **Domain Layer**: Logika bisnis dan engine inti seperti `lib/forecasting/arima-engine.ts`.
- **Infrastructure Layer**: Operasi database ada di `lib/repositories/` dengan Supabase Client.

## 📝 Lisensi
Hak Cipta © 2026. Semua Hak Dilindungi.
