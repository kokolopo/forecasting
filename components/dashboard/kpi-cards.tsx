"use client";

import {
  ShoppingCart,
  DollarSign,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatNumber, formatPercentage, calculatePercentageChange } from "@/lib/utils";

interface KPICardsProps {
  totalQuantity: number;
  totalRevenue: number;
  monthlyData: { month: string; total_quantity: number; total_revenue: number }[];
}

export function KPICards({ totalQuantity, totalRevenue, monthlyData }: KPICardsProps) {
  // Calculate average monthly sales
  const avgMonthlySales =
    monthlyData.length > 0
      ? totalQuantity / monthlyData.length
      : 0;

  // Calculate last month vs previous month change for quantity
  const lastMonthQty = monthlyData.length > 0 ? monthlyData[monthlyData.length - 1].total_quantity : 0;
  const prevMonthQty = monthlyData.length > 1 ? monthlyData[monthlyData.length - 2].total_quantity : 0;
  const salesChange = calculatePercentageChange(lastMonthQty, prevMonthQty);

  // Revenue change
  const lastMonthRev = monthlyData.length > 0 ? monthlyData[monthlyData.length - 1].total_revenue : 0;
  const prevMonthRev = monthlyData.length > 1 ? monthlyData[monthlyData.length - 2].total_revenue : 0;
  const revenueChange = calculatePercentageChange(lastMonthRev, prevMonthRev);

  const kpis = [
    {
      title: "Total Penjualan",
      value: formatNumber(totalQuantity),
      subtitle: "unit terjual",
      change: salesChange,
      icon: ShoppingCart,
      gradient: "from-blue-500 to-blue-600",
      bgGlow: "bg-blue-500/10",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(totalRevenue),
      subtitle: "total pendapatan",
      change: revenueChange,
      icon: DollarSign,
      gradient: "from-emerald-500 to-emerald-600",
      bgGlow: "bg-emerald-500/10",
    },
    {
      title: "Rata-rata Bulanan",
      value: formatNumber(Math.round(avgMonthlySales)),
      subtitle: "unit/bulan",
      change: 0,
      icon: BarChart3,
      gradient: "from-amber-500 to-amber-600",
      bgGlow: "bg-amber-500/10",
    },
    {
      title: "Penjualan Terakhir",
      value: formatNumber(lastMonthQty),
      subtitle: "unit bulan ini",
      change: salesChange,
      icon: TrendingUp,
      gradient: "from-violet-500 to-violet-600",
      bgGlow: "bg-violet-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {kpis.map((kpi, index) => (
        <Card
          key={kpi.title}
          className="border border-border/50 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden group"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">
                  {kpi.title}
                </p>
                <p className="text-2xl font-bold tracking-tight animate-counter">
                  {kpi.value}
                </p>
                <div className="flex items-center gap-2">
                  {kpi.change !== 0 && (
                    <span
                      className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                        kpi.change > 0
                          ? "text-emerald-700 bg-emerald-100 dark:text-emerald-400 dark:bg-emerald-400/10"
                          : "text-red-700 bg-red-100 dark:text-red-400 dark:bg-red-400/10"
                      }`}
                    >
                      {formatPercentage(kpi.change)}
                    </span>
                  )}
                  <span className="text-xs text-muted-foreground">
                    {kpi.subtitle}
                  </span>
                </div>
              </div>
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${kpi.gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}
              >
                <kpi.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
