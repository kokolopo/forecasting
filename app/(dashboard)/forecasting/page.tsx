import { Suspense } from "react";
import { getActiveProducts } from "@/actions/product-actions";
import { ForecastingClient } from "@/components/forecasting/forecasting-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Forecasting" };

async function ForecastingContent() {
  const products = await getActiveProducts();
  return <ForecastingClient products={products} />;
}

export default function ForecastingPage() {
  return (
    <Suspense fallback={<div className="space-y-6"><Skeleton className="h-12 w-64" /><Skeleton className="h-[200px]" /><Skeleton className="h-[400px]" /></div>}>
      <ForecastingContent />
    </Suspense>
  );
}
