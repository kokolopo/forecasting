import { Suspense } from "react";
import { getDashboardData } from "@/actions/sales-actions";
import { getLatestForecasts } from "@/actions/forecast-actions";
import { KPICards } from "@/components/dashboard/kpi-cards";
import { SalesTrendChart } from "@/components/dashboard/sales-trend-chart";
import { RevenueTrendChart } from "@/components/dashboard/revenue-trend-chart";
import { ProductDistributionChart } from "@/components/dashboard/product-distribution-chart";
import { ProductSalesTrendChart } from "@/components/dashboard/product-sales-trend-chart";
import { RecentForecasts } from "@/components/dashboard/recent-forecasts";
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton";

export const metadata = {
  title: "Dashboard",
};

async function DashboardContent() {
  const [dashboardData, recentForecasts] = await Promise.all([
    getDashboardData(),
    getLatestForecasts(5),
  ]);

  const { totalSales, monthlyData, distribution, productTrends } = dashboardData;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPI Cards */}
      <KPICards
        totalQuantity={totalSales.total_quantity}
        totalRevenue={totalSales.total_revenue}
        monthlyData={monthlyData}
      />

      {/* Product Sales Trend — Full Width */}
      <ProductSalesTrendChart data={productTrends} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SalesTrendChart data={monthlyData} />
        <RevenueTrendChart data={monthlyData} />
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1">
          <ProductDistributionChart data={distribution} />
        </div>
        <div className="xl:col-span-2">
          <RecentForecasts data={recentForecasts} />
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
