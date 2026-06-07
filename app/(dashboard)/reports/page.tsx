import { Suspense } from "react";
import { getActiveProducts } from "@/actions/product-actions";
import { ReportsClient } from "@/components/reports/reports-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Laporan" };

async function ReportsContent() {
  const products = await getActiveProducts();
  return <ReportsClient products={products} />;
}

export default function ReportsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-[400px]" />}>
      <ReportsContent />
    </Suspense>
  );
}
