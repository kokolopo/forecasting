"use client";

import { useState } from "react";
import { Loader2, TrendingUp, TrendingDown, Minus, BarChart3, Activity } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Area, ComposedChart, Legend,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

import { runForecast } from "@/actions/forecast-actions";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import type { Product, ForecastResult } from "@/types";

interface ForecastingClientProps {
  products: Product[];
}

export function ForecastingClient({ products }: ForecastingClientProps) {
  const [selectedProduct, setSelectedProduct] = useState("");
  const [periods, setPeriods] = useState("3");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ForecastResult | null>(null);

  async function handleForecast() {
    if (!selectedProduct) {
      toast.error("Pilih produk terlebih dahulu");
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.set("product_id", selectedProduct);
      formData.set("forecast_periods", periods);

      const res = await runForecast(formData);
      if (res.error) {
        toast.error(res.error);
      } else if (res.data) {
        setResult(res.data);
        toast.success("Forecast berhasil dijalankan");
      }
    } finally {
      setIsLoading(false);
    }
  }

  // Build chart data combining historical and forecast
  const chartData = result ? [
    ...result.historical.map((h) => ({
      label: h.label,
      actual: h.value,
      forecast: null as number | null,
      upper: null as number | null,
      lower: null as number | null,
    })),
    // Bridge point: last historical value appears in both series
    ...(result.historical.length > 0 ? [{
      label: result.historical[result.historical.length - 1].label!,
      actual: result.historical[result.historical.length - 1].value,
      forecast: result.historical[result.historical.length - 1].value,
      upper: result.historical[result.historical.length - 1].value,
      lower: result.historical[result.historical.length - 1].value,
    }] : []),
    ...result.forecasted.map((f, i) => ({
      label: f.label,
      actual: null as number | null,
      forecast: f.value,
      upper: result.confidence_intervals[i]?.upper ?? null,
      lower: result.confidence_intervals[i]?.lower ?? null,
    })),
  ].filter((d, i, arr) => {
    // Remove duplicate bridge point from historical
    if (i > 0 && d.label === arr[i-1].label && d.actual !== null && arr[i-1].actual !== null) return false;
    return true;
  }) : [];

  const trendConfig = {
    increasing: { icon: TrendingUp, label: "Naik", color: "text-emerald-600", bg: "bg-emerald-100 dark:bg-emerald-400/10" },
    stable: { icon: Minus, label: "Stabil", color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-400/10" },
    decreasing: { icon: TrendingDown, label: "Turun", color: "text-red-600", bg: "bg-red-100 dark:bg-red-400/10" },
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Forecasting</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Prediksi penjualan menggunakan algoritma ARIMA
        </p>
      </div>

      {/* Configuration */}
      <Card className="border border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            Konfigurasi Forecast
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="space-y-2 flex-1">
              <Label>Produk</Label>
              <Select value={selectedProduct} onValueChange={(val) => val && setSelectedProduct(val)}>
                <SelectTrigger><SelectValue placeholder="Pilih produk" /></SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.product_name} ({p.brand})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 w-full sm:w-48">
              <Label>Periode Forecast</Label>
              <Select value={periods} onValueChange={(val) => val && setPeriods(val)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Bulan</SelectItem>
                  <SelectItem value="3">3 Bulan</SelectItem>
                  <SelectItem value="6">6 Bulan</SelectItem>
                  <SelectItem value="12">12 Bulan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleForecast} disabled={isLoading || !selectedProduct} className="gap-2 min-w-[160px]">
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" />Memproses...</> : <><BarChart3 className="w-4 h-4" />Jalankan Forecast</>}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {result && (
        <>
          {/* Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border border-border/50">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">Tren</p>
                <div className="flex items-center gap-2">
                  {(() => {
                    const t = trendConfig[result.trend];
                    const Icon = t.icon;
                    return (
                      <Badge className={`${t.bg} ${t.color} border-0 gap-1`}>
                        <Icon className="w-3 h-3" /> {t.label}
                      </Badge>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>
            <Card className="border border-border/50 cursor-help" title="Mean Absolute Error — rata-rata kesalahan absolut prediksi">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">MAE</p>
                <p className="text-xl font-bold">{result.metrics.mae.toFixed(2)}</p>
              </CardContent>
            </Card>
            <Card className="border border-border/50 cursor-help" title="Mean Absolute Percentage Error — akurasi prediksi dalam persentase">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">MAPE</p>
                <p className="text-xl font-bold">{result.metrics.mape.toFixed(2)}%</p>
              </CardContent>
            </Card>
            <Card className="border border-border/50 cursor-help" title="Root Mean Square Error — sensitivitas terhadap error besar">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">RMSE</p>
                <p className="text-xl font-bold">{result.metrics.rmse.toFixed(2)}</p>
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <Card className="border border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">
                Historical vs Forecast — {result.product_name}
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                ARIMA({result.parameters.p},{result.parameters.d},{result.parameters.q})
              </p>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                        fontSize: "13px",
                      }}
                      formatter={(value, name) => {
                        if (value === null || value === undefined) return ["-", String(name)];
                        const labels: Record<string, string> = {
                          actual: "Aktual",
                          forecast: "Forecast",
                          upper: "Batas Atas",
                          lower: "Batas Bawah",
                        };
                        return [`${formatNumber(Number(value))} unit`, labels[String(name)] || String(name)];
                      }}
                    />
                    <Legend
                      formatter={(value) => {
                        const labels: Record<string, string> = {
                          actual: "Aktual",
                          forecast: "Forecast",
                          upper: "Confidence Interval",
                        };
                        return <span className="text-xs">{labels[value] || value}</span>;
                      }}
                    />
                    {/* Confidence interval band */}
                    <Area type="monotone" dataKey="upper" stroke="none" fill="#2563EB" fillOpacity={0.08} legendType="none" />
                    <Area type="monotone" dataKey="lower" stroke="none" fill="#ffffff" fillOpacity={1} legendType="none" />
                    {/* Lines */}
                    <Line type="monotone" dataKey="actual" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} connectNulls={false} />
                    <Line type="monotone" dataKey="forecast" stroke="#F59E0B" strokeWidth={2.5} strokeDasharray="5 5" dot={{ r: 3 }} connectNulls={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Data Table */}
          <Card className="border border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Detail Hasil Forecast</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">Periode</TableHead>
                      <TableHead className="font-semibold text-right">Aktual</TableHead>
                      <TableHead className="font-semibold text-right">Forecast</TableHead>
                      <TableHead className="font-semibold text-right hidden sm:table-cell">Batas Bawah</TableHead>
                      <TableHead className="font-semibold text-right hidden sm:table-cell">Batas Atas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.forecasted
                      .map((f, i) => ({
                        f,
                        lower: result.confidence_intervals[i]?.lower ?? 0,
                        upper: result.confidence_intervals[i]?.upper ?? 0,
                      }))
                      .reverse()
                      .map(({ f, lower, upper }) => (
                        <TableRow key={f.date} className="bg-amber-50/50 dark:bg-amber-400/5">
                          <TableCell className="text-sm font-medium">{f.label}</TableCell>
                          <TableCell className="text-right text-muted-foreground">-</TableCell>
                          <TableCell className="text-right font-bold text-amber-600">{formatNumber(f.value)}</TableCell>
                          <TableCell className="text-right text-sm hidden sm:table-cell">{formatNumber(lower)}</TableCell>
                          <TableCell className="text-right text-sm hidden sm:table-cell">{formatNumber(upper)}</TableCell>
                        </TableRow>
                      ))}
                    {[...result.historical].reverse().map((h) => (
                      <TableRow key={h.date}>
                        <TableCell className="text-sm">{h.label}</TableCell>
                        <TableCell className="text-right font-medium">{formatNumber(h.value)}</TableCell>
                        <TableCell className="text-right text-muted-foreground">-</TableCell>
                        <TableCell className="text-right text-muted-foreground hidden sm:table-cell">-</TableCell>
                        <TableCell className="text-right text-muted-foreground hidden sm:table-cell">-</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
