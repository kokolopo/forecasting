// ============================================================
// HT Sales Forecasting System — Domain Types
// ============================================================

// --- Database Row Types ---

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export type UserRole = 'admin' | 'manager';

export interface Product {
  id: string;
  product_code: string;
  product_name: string;
  category: string;
  brand: string;
  price: number;
  status: ProductStatus;
  created_at: string;
  updated_at: string;
}

export type ProductStatus = 'active' | 'inactive';

export interface Sale {
  id: string;
  sales_date: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_sales: number;
  created_at: string;
  updated_at: string;
  // Joined fields
  product?: Product;
}

export interface Forecast {
  id: string;
  product_id: string;
  forecast_period: number;
  forecast_date: string;
  forecast_value: number;
  actual_value: number | null;
  upper_bound: number | null;
  lower_bound: number | null;
  mae: number | null;
  mape: number | null;
  rmse: number | null;
  parameters: ARIMAParams | null;
  created_at: string;
  // Joined fields
  product?: Product;
}

// --- ARIMA Types ---

export interface ARIMAParams {
  p: number;
  d: number;
  q: number;
}

export interface ForecastConfig {
  product_id: string;
  forecast_periods: 1 | 3 | 6 | 12;
}

export interface ForecastResult {
  product_id: string;
  product_name: string;
  historical: TimeSeriesPoint[];
  forecasted: TimeSeriesPoint[];
  confidence_intervals: ConfidenceInterval[];
  metrics: ForecastMetrics;
  trend: TrendDirection;
  parameters: ARIMAParams;
}

export interface TimeSeriesPoint {
  date: string;        // YYYY-MM format
  value: number;
  label?: string;      // Human-readable label (e.g., "Jan 2025")
}

export interface ConfidenceInterval {
  date: string;
  upper: number;
  lower: number;
}

export interface ForecastMetrics {
  mae: number;        // Mean Absolute Error
  mape: number;       // Mean Absolute Percentage Error (%)
  rmse: number;       // Root Mean Square Error
}

export type TrendDirection = 'increasing' | 'stable' | 'decreasing';

// --- Dashboard Types ---

export interface KPIData {
  title: string;
  value: number;
  formatted_value: string;
  change: number;         // percentage change from previous period
  change_type: 'increase' | 'decrease' | 'neutral';
  icon: string;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  secondary_value?: number;
}

export interface DashboardData {
  kpis: {
    total_sales: KPIData;
    total_revenue: KPIData;
    avg_monthly_sales: KPIData;
    forecast_next_month: KPIData;
  };
  sales_trend: ChartDataPoint[];
  revenue_trend: ChartDataPoint[];
  product_distribution: { name: string; value: number; fill: string }[];
  recent_forecasts: Forecast[];
}

// --- API Types ---

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface ApiError {
  message: string;
  code: string;
  details?: Record<string, string[]>;
}

export interface SearchParams {
  query?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface ProductFilters extends SearchParams {
  category?: string;
  brand?: string;
  status?: ProductStatus;
}

export interface SalesFilters extends SearchParams {
  product_id?: string;
  date_from?: string;
  date_to?: string;
}

// --- Report Types ---

export interface ReportConfig {
  type: 'pdf' | 'excel';
  date_from: string;
  date_to: string;
  product_id?: string;
  include_forecast?: boolean;
}

// --- CSV Import Types ---

export interface CSVRow {
  sales_date: string;
  product_code: string;
  quantity: string;
  unit_price: string;
}

export interface CSVImportResult {
  total: number;
  success: number;
  failed: number;
  errors: CSVImportError[];
}

export interface CSVImportError {
  row: number;
  field: string;
  message: string;
}

// --- Notification Types ---

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  created_at: string;
}
