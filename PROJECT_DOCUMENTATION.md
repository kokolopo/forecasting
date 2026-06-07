# Dokumentasi Proyek: HT Sales Forecasting System

## 1. Pendahuluan
**HT Sales Forecasting System** adalah aplikasi web modern yang dibangun untuk melakukan peramalan (forecasting) penjualan produk Handy Talky (HT) berdasarkan data historis penjualan. Aplikasi ini menyediakan dashboard analitik, manajemen produk, pencatatan data penjualan, dan mesin peramalan penjualan menggunakan algoritma time series forecasting ARIMA (AutoRegressive Integrated Moving Average).

Sistem ini membantu manajemen dan tim penjualan untuk:
- Melihat riwayat penjualan.
- Memprediksi volume penjualan untuk beberapa periode ke depan.
- Mengidentifikasi tren penjualan (meningkat, menurun, atau stabil).
- Merencanakan stok dan pengadaan barang secara lebih efisien.

## 2. Arsitektur Sistem
Aplikasi ini dibangun menggunakan arsitektur **Clean Architecture** berlapis dengan teknologi Next.js App Router.

### 2.1. Tech Stack
- **Frontend / Framework:** Next.js 16 (App Router), TypeScript, React 19
- **Styling & UI:** Tailwind CSS v4, Shadcn UI (berbasis @base-ui/react), Lucide Icons
- **Visualisasi Data:** Recharts
- **Validasi Data:** Zod, React Hook Form
- **Backend / API:** Next.js Server Actions
- **Database & Autentikasi:** PostgreSQL (melalui Supabase), Supabase Auth
- **PDF & Export:** jsPDF, xlsx, PapaParse (untuk CSV)
- **Testing:** Jest, React Testing Library

### 2.2. Struktur Direktori Utama
- `app/` : Lapisan Presentasi (UI, Pages, Layouts). Menggunakan Next.js App Router.
- `components/` : Komponen antarmuka pengguna (UI) yang dapat digunakan kembali. Termasuk komponen Shadcn UI.
- `actions/` : Lapisan Aplikasi (Server Actions). Menangani logika bisnis yang menghubungkan frontend dengan database. Terdapat modul aksi untuk auth, produk, penjualan, dan forecasting.
- `lib/` : Lapisan Domain dan Infrastruktur. 
  - `lib/forecasting/` : Berisi mesin inti logika peramalan ARIMA.
  - `lib/repositories/` : Abstraksi akses data ke Supabase (jika ada).
  - `lib/utils.ts` : Fungsi-fungsi pembantu utilitas.
- `supabase/` : File konfigurasi atau migrasi spesifik untuk Supabase.
- `types/` : Definisi tipe TypeScript secara global.
- `validations/` : Skema validasi menggunakan Zod untuk form input.

## 3. Skema Database
Sistem menggunakan database relasional (PostgreSQL di Supabase) dengan struktur tabel utama sebagai berikut:

### Tabel `users`
Menyimpan data pengguna aplikasi.
- `id` (UUID, Primary Key)
- `email` (Varchar)
- `role` (Varchar: Admin/Manager)
- `created_at` (Timestamp)

### Tabel `products`
Menyimpan master data produk Handy Talky.
- `id` (UUID, Primary Key)
- `product_code` (Varchar)
- `product_name` (Varchar)
- `category` (Varchar)
- `brand` (Varchar)
- `price` (Numeric)
- `status` (Varchar: active/inactive)
- `created_at` (Timestamp)

### Tabel `sales`
Menyimpan rekaman transaksi/penjualan historis.
- `id` (UUID, Primary Key)
- `sales_date` (Date)
- `product_id` (UUID, Foreign Key)
- `quantity` (Integer)
- `unit_price` (Numeric)
- `total_sales` (Numeric)
- `created_at` (Timestamp)

### Tabel `forecasts`
Menyimpan hasil peramalan yang sudah dijalankan.
- `id` (UUID, Primary Key)
- `product_id` (UUID, Foreign Key)
- `forecast_period` (Integer, durasi ramalan ke depan)
- `forecast_date` (Date)
- `forecast_value` (Numeric)
- `actual_value` (Numeric)
- `mae` (Numeric, metrik akurasi)
- `mape` (Numeric, metrik akurasi)
- `rmse` (Numeric, metrik akurasi)
- `created_at` (Timestamp)

## 4. Modul Fungsional Utama

### 4.1. Autentikasi (Authentication)
Dikelola di `actions/auth-actions.ts`. Menggunakan Supabase Auth dengan keamanan level baris (Row Level Security/RLS) untuk membatasi hak akses antar role (misalnya Admin vs Manager).

### 4.2. Manajemen Produk (Product Management)
Dikelola di `actions/product-actions.ts`. Memiliki fungsi CRUD (Create, Read, Update, Delete) yang terhubung ke tabel `products`. Menyediakan fitur filter dan pencarian produk aktif.

### 4.3. Data Penjualan (Sales Data)
Dikelola di `actions/sales-actions.ts`. Mendukung pengisian manual satu per satu, maupun *bulk import* dengan format Excel/CSV menggunakan library `xlsx` atau `papaparse`. Memiliki validasi untuk mencegah input nilai negatif atau entri ganda.

### 4.4. Forecasting & Analytics
Dikelola di `actions/forecast-actions.ts` dan logic perhitungannya berada di `lib/forecasting/`. Proses ini membaca data penjualan, mengelompokkannya per bulan, lalu melakukan perhitungan ARIMA untuk mengembalikan nilai prediksi bulan depan beserta *Confidence Interval* (batas atas dan bawah).

## 5. Security & Deployment
- Semua endpoint interaksi data diamankan melalui pengecekan sesi aktif Server Actions.
- Menggunakan Environment Variables untuk kunci akses (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
- Aplikasi dioptimalkan dan dikonfigurasi sepenuhnya untuk kemudahan integrasi dan deployment langsung ke Vercel.
