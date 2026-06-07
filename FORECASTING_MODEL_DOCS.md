# Dokumentasi Model Forecasting: ARIMA Engine

Sistem ini menggunakan model peramalan *AutoRegressive Integrated Moving Average* (ARIMA) yang dikembangkan dari awal menggunakan murni TypeScript. Modul inti terletak di direktori `lib/forecasting/`. Pilihan penggunaan TypeScript bertujuan untuk memudahkan integrasi langsung di environment Node.js / Next.js Edge tanpa perlu menyiapkan backend terpisah (misalnya Python/Flask) untuk kebutuhan prediksi dataset skala menengah (data per bulan).

## 1. Konsep Dasar Model ARIMA(p,d,q)
ARIMA terdiri dari tiga komponen utama:
- **AR (AutoRegressive) - *p***: Hubungan antara nilai saat ini dengan observasi masa lalu.
- **I (Integrated) - *d***: Proses diferensiasi (pengurangan) nilai saat ini dengan nilai sebelumnya untuk membuat deret waktu menjadi stasioner (menghilangkan tren).
- **MA (Moving Average) - *q***: Hubungan antara observasi saat ini dengan sisa kesalahan (*residual error*) masa lalu.

---

## 2. Pipeline / Alur Kerja Model
Proses forecasting dilakukan secara sekuensial dan terotomatisasi di dalam kelas `ARIMAEngine` (`lib/forecasting/arima-engine.ts`).

```mermaid
graph TD
    A[Data Penjualan Historis] --> B(Tahap 1: Pra-Pemrosesan / Fill Gaps)
    B --> C{Tahap 2: Cek Stasioneritas}
    C -- Tidak Stasioner --> D[Diferensiasi d=1 atau d=2]
    D --> C
    C -- Stasioner --> E(Tahap 3: Estimasi Orde p dan q via ACF/PACF)
    E --> F(Tahap 4: Pelatihan Model / Fitting Koefisien AR & MA)
    F --> G(Tahap 5: Prediksi Masa Depan & Re-integrasi / Undifference)
    G --> H(Tahap 6: Hitung Metrik Akurasi MAE, MAPE, RMSE)
    H --> I(Tahap 7: Kalkulasi Confidence Interval & Deteksi Tren)
    I --> J([Hasil Forecasting Lengkap])
    
    style A fill:#2563EB,color:#fff,stroke:#fff
    style J fill:#22C55E,color:#fff,stroke:#fff
    style C fill:#F59E0B,color:#fff,stroke:#fff
```

### Tahap 1: Pra-Pemrosesan Data (Data Preparation)
Lokasi: `data-processor.ts` -> `fillMonthlyGaps()`
Data historis dari database seringkali bolong (misal tidak ada penjualan di bulan tertentu). Engine akan merapikan data ini, membuat rentang tanggal yang berkelanjutan dari bulan pertama ke bulan terakhir, dan mengisi angka `0` pada bulan yang tidak memiliki transaksi. 

```mermaid
flowchart LR
    A[(Data Mentah<br/>dari DB)] --> B[Urutkan Berdasarkan Bulan]
    B --> C[Tentukan Bulan Awal & Akhir]
    C --> D{Looping Rentang Bulan}
    
    D -- Jika Transaksi Ada --> E[Ambil Total Qty]
    D -- Jika Kosong --> F[Set Qty = 0]
    
    E --> G[Push ke Array]
    F --> G
    
    G --> H{Sudah Bulan Akhir?}
    H -- Belum --> D
    H -- Sudah --> I([Time Series Berkelanjutan])
    
    style A fill:#bbf7d0,stroke:#22c55e,color:#000
    style I fill:#bfdbfe,stroke:#3b82f6,color:#000
```

Syarat minimum: Model membutuhkan minimal 4 observasi bulan agar dapat melakukan kalkulasi yang representatif.

### Tahap 2: Pengecekan Stasioneritas & Estimasi 'd'
Lokasi: `data-processor.ts` -> `isStationary()`, `estimateD()`
Deret waktu yang baik untuk ARIMA harus stasioner (rata-rata dan varians stabil dari waktu ke waktu).
- Engine menguji rasio varians dan rata-rata antara paruh pertama dan kedua dari deret waktu historis.
- Jika data tidak stasioner, data akan di-diferensiasi (dikurangi dengan data sebelumnya) sejumlah orde `d` (umumnya 1 atau 2 kali) hingga stasioner.

### Tahap 3: Estimasi Parameter 'p' dan 'q'
- **Orde AR (p)**: Diestimasi melalui nilai Partial Autocorrelation. Program mencari lag (p) yang masih memiliki korelasi signifikan melebihi *threshold statistical significance* (`1.96 / sqrt(N)`).
- **Orde MA (q)**: Diestimasi melalui nilai Autocorrelation (ACF). Pendekatan serupa dengan threshold digunakan untuk menentukan batas `q` yang relevan.

### Tahap 4: Pelatihan Model (Fitting) & Perhitungan Koefisien
Setelah parameter (p, d, q) didapatkan, model mempelajari data historis:
1. **Koefisien AR**: Dihitung menggunakan estimasi persamaan Yule-Walker dan rekrusi Levinson-Durbin (Metode Burg). Hal ini menentukan bobot pengaruh bulan-bulan lalu.
2. **Residual**: Setelah prediksi AR dibuat, selisih antara nilai aktual dengan prediksi AR disimpan sebagai *residual error*.
3. **Koefisien MA**: Dihitung menggunakan Autokorelasi berdasar pada array residual error yang telah didapat.

### Tahap 5: Prediksi Masa Depan (Forecasting)
Model akan mengkombinasikan koefisien AR dan MA untuk nilai-nilai baru di luar batasan data historis sejumlah *forecastPeriods* (misalnya 3, 6, 12 bulan ke depan). 
Data prediksi ini kemudian di-reintegrasi (*undifference*) sebanyak `d` kali untuk mengembalikannya ke skala volume penjualan aslinya.
Nilai ramalan di bawah 0 akan dibulatkan menjadi 0 karena volume penjualan tidak mungkin negatif.

### Tahap 6: Walk-forward Validation (Akurasi Model)
Untuk mendapatkan ukuran seberapa akurat model, model melakukan simulasi pelatihan ulang membagi data menjadi Train (80%) dan Test (20%). 
Lalu dari selisih prediksi dengan data Test tersebut, diekstrak 3 metrik dalam `metrics.ts`:
- **MAE (Mean Absolute Error)**: Rata-rata margin kesalahan absolut (dalam unit kuantitas).
- **MAPE (Mean Absolute Percentage Error)**: Rata-rata margin kesalahan dalam bentuk persentase (%).
- **RMSE (Root Mean Square Error)**: Akar dari rata-rata kuadrat kesalahan. Sensitif pada lonjakan kesalahan besar (outlier).

### Tahap 7: Perhitungan Confidence Intervals & Tren
- **Confidence Interval (Batas Kepercayaan)**: Menggunakan standar deviasi residual (margin error). Rentang ini dikalikan dengan konstanta Z-Score (1.96 untuk 95% konfidensi) dan `sqrt(periode_ke_n)`. Memberikan margin estimasi batas tertinggi dan batas terendah dari proyeksi yang mungkin terjadi.
- **Trend Detection**: Melakukan *Simple Linear Regression* pada keseluruhan data. Kemiringan/Slope dibandingkan dengan batas deviasi (+/- 2%) untuk menentukan pelabelan apakah status barang tersebut sedang `increasing` (Meningkat), `decreasing` (Menurun), atau `stable` (Stabil).

## Kesimpulan
Pendekatan pure TypeScript ARIMA Engine ini dirancang agar ringan (*lightweight*) namun tetap secara dinamis menyesuaikan tipe fluktuasi deret waktu menggunakan Auto-estimation terhadap orde Parameter `p, d, q`. Seluruh kalkulasi beroperasi disisi server secara efisien lewat Server Actions Next.js.


```mermaid
flowchart TD
    %% Define Swimlanes
    subgraph User [Admin / Manager]
        direction TB
        Start([Mulai])
        InputData[Input/Upload Data Penjualan]
        ReqForecast[Pilih SKU & Minta Forecast]
        ViewDash[Analisis Dashboard Visualisasi]
        End([Selesai])
    end

    subgraph Frontend [Frontend: Next.js Client]
        direction TB
        ValData[Validasi Format Data]
        ReqAPI[Panggil Server Action]
        Render[Render Composed Chart & Recharts]
    end

    subgraph Supabase [Database: Supabase]
        direction TB
        SaveHist[(Simpan ke `sales`)]
        FetchHist[(Ambil Data Historis SKU)]
        SaveFore[(Simpan ke `forecasts`)]
    end

    subgraph Analytics [Analytics: Next.js Server Action]
        direction TB
        Process[Tuning Parameter p, d, q (TypeScript)]
        Calc[Kalkulasi ARIMA & Confidence Interval]
    end

    %% Flow/Connections
    Start --> InputData
    InputData --> ValData
    ValData --> SaveHist
    
    SaveHist --> ReqForecast
    ReqForecast --> ReqAPI
    ReqAPI --> FetchHist
    
    FetchHist --> Process
    Process --> Calc
    Calc --> SaveFore
    
    SaveFore --> Render
    Render --> ViewDash
    ViewDash --> End

    %% Styling
    classDef startend fill:#10b981,stroke:#047857,stroke-width:2px,color:white;
    classDef user fill:#bfdbfe,stroke:#3b82f6,stroke-width:2px;
    classDef frontend fill:#fef08a,stroke:#eab308,stroke-width:2px;
    classDef db fill:#bbf7d0,stroke:#22c55e,stroke-width:2px;
    classDef ts fill:#ddd6fe,stroke:#8b5cf6,stroke-width:2px;

    class Start,End startend;
    class InputData,ReqForecast,ViewDash user;
    class ValData,ReqAPI,Render frontend;
    class SaveHist,FetchHist,SaveFore db;
    class Process,Calc ts;
```