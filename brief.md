Berikut brief yang dapat langsung Anda berikan kepada AI Agent Antigravity untuk membangun aplikasi forecasting penjualan Handy Talky (HT).

---

# PROJECT BRIEF

## Nama Project

**HT Sales Forecasting System**

## Tujuan Sistem

Membangun aplikasi web modern untuk melakukan forecasting (prediksi) penjualan produk Handy Talky (HT) berdasarkan data historis penjualan menggunakan algoritma time series forecasting (ARIMA).

Sistem digunakan oleh manajemen dan tim penjualan untuk:

* Melihat histori penjualan HT
* Melakukan forecasting penjualan periode berikutnya
* Menganalisis tren penjualan
* Membantu perencanaan stok dan pengadaan barang
* Menampilkan dashboard analitik yang mudah dipahami

---

# Tech Stack

## Frontend

* Next.js 15 (App Router)
* TypeScript
* TailwindCSS
* Shadcn/UI
* Recharts
* React Hook Form
* Zod Validation

## Backend

* Next.js Server Actions
* API Routes

## Database

* PostgreSQL (Supabase)

## Authentication

* Supabase Auth

## Deployment

* Vercel

---

# Design Guidelines

## Theme

Modern SaaS Dashboard

### Color Palette

Primary:

* #2563EB (Blue)

Secondary:

* #0F172A (Dark Navy)

Success:

* #22C55E

Warning:

* #F59E0B

Danger:

* #EF4444

Background:

* #F8FAFC

Cards:

* White with subtle shadow

---

## UI Style

Modern, clean, minimalistic

Inspired by:

* Linear
* Stripe Dashboard
* Vercel Dashboard
* Notion Analytics

Features:

* Rounded corners (16px)
* Soft shadows
* Smooth animation
* Responsive mobile/tablet/desktop
* Dark Mode support

---

# User Roles

## Admin

Can:

* Manage products
* Import sales data
* Run forecasting
* View analytics
* Manage users

## Manager

Can:

* View dashboard
* View forecasting
* Download reports

---

# Main Features

---

## 1. Authentication

### Login

Fields:

* Email
* Password

Features:

* Remember me
* Forgot password
* Secure session

---

## 2. Dashboard

### KPI Cards

Display:

* Total Sales
* Total Revenue
* Average Monthly Sales
* Forecast Next Month

### Charts

#### Sales Trend

Line Chart

X:

* Month

Y:

* Sales Quantity

#### Revenue Trend

Line Chart

#### Product Distribution

Pie Chart

---

## 3. Product Management

CRUD Product

Fields:

| Field        | Type            |
| ------------ | --------------- |
| id           | UUID            |
| product_code | varchar         |
| product_name | varchar         |
| category     | varchar         |
| brand        | varchar         |
| price        | numeric         |
| status       | active/inactive |

Features:

* Search
* Filter
* Pagination

---

## 4. Sales Data Management

CRUD Sales Data

Fields:

| Field       | Type    |
| ----------- | ------- |
| id          | UUID    |
| sales_date  | date    |
| product_id  | UUID    |
| quantity    | integer |
| unit_price  | numeric |
| total_sales | numeric |

Features:

* Manual input
* CSV upload
* Bulk import

Validation:

* No negative values
* No duplicate transaction

---

## 5. Forecasting Module

### Forecast Configuration

Input:

* Product
* Forecast Period

Options:

* 1 Month
* 3 Months
* 6 Months
* 12 Months

---

### Forecast Engine

Algorithm:

ARIMA

Steps:

1. Aggregate historical sales monthly
2. Check stationarity
3. Differencing
4. Determine p,d,q
5. Train ARIMA model
6. Generate forecast
7. Save forecast result

---

### Forecast Output

Display:

| Period | Actual | Forecast |
| ------ | ------ | -------- |
| Jan    | 120    | -        |
| Feb    | 145    | -        |
| Mar    | 132    | -        |
| Apr    | -      | 155      |
| May    | -      | 170      |

Metrics:

* MAE
* MAPE
* RMSE

---

## 6. Forecast Visualization

Charts:

### Historical vs Forecast

Line Chart

Series:

* Historical Sales
* Forecast Sales

### Trend Analysis

Display:

* Increasing Trend
* Stable Trend
* Decreasing Trend

### Confidence Interval

Show:

* Upper Bound
* Lower Bound

---

## 7. Reports

Generate:

### PDF

Contains:

* Sales Summary
* Forecast Result
* Charts

### Excel

Contains:

* Raw Data
* Forecast Data

---

# Database Schema

## users

```sql
id uuid pk
email varchar
role varchar
created_at timestamp
```

## products

```sql
id uuid pk
product_code varchar
product_name varchar
category varchar
brand varchar
price numeric
status varchar
created_at timestamp
```

## sales

```sql
id uuid pk
sales_date date
product_id uuid
quantity integer
unit_price numeric
total_sales numeric
created_at timestamp
```

## forecasts

```sql
id uuid pk
product_id uuid
forecast_period integer
forecast_date date
forecast_value numeric
actual_value numeric
mae numeric
mape numeric
rmse numeric
created_at timestamp
```

---

# Dashboard Layout

```text
----------------------------------------------------
Sidebar
----------------------------------------------------
Dashboard
Products
Sales Data
Forecasting
Reports
Settings
----------------------------------------------------

Top Navbar
----------------------------------------------------
Search
Notifications
Profile
----------------------------------------------------

Main Content
----------------------------------------------------
KPI Cards

Sales Trend Chart

Revenue Trend Chart

Forecast Summary

Recent Forecast Results
----------------------------------------------------
```

---

# AI Agent Development Requirements

1. Use Clean Architecture.
2. Use TypeScript strict mode.
3. Implement Repository Pattern.
4. Use Server Components where possible.
5. Optimize performance using caching.
6. Create reusable UI components.
7. Responsive design for all screen sizes.
8. Add loading skeletons.
9. Add error boundaries.
10. Add form validation using Zod.
11. Use Supabase Row Level Security (RLS).
12. Generate SQL migration scripts.
13. Generate database seed data.
14. Create API documentation.
15. Include unit testing using Jest.
16. Include E2E testing using Playwright.

---

# Expected Deliverables

* Complete Next.js source code
* Supabase schema and migrations
* Seed data
* Authentication module
* Dashboard analytics
* Product management
* Sales management
* ARIMA forecasting module
* PDF/Excel reporting
* Responsive modern UI
* Deployment-ready configuration for Vercel

---

# Additional Enhancement (Recommended)

Tambahkan fitur berikut agar lebih bernilai secara bisnis:

* Forecast per Produk HT
* Forecast per Brand
* Forecast per Wilayah
* Safety Stock Recommendation
* Reorder Point Calculation
* Low Stock Alert
* Forecast Accuracy Monitoring
* AI Insight Generator (LLM Summary)
* Export Dashboard as PDF
* Multi-branch Support
