import { Suspense } from "react";
import { SalesForm } from "@/components/sales/sales-form";
import { getActiveProducts } from "@/actions/product-actions";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = { title: "Tambah Penjualan" };

async function FormContent() {
  const products = await getActiveProducts();
  return <SalesForm products={products} />;
}

export default function NewSalePage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tambah Penjualan</h1>
        <p className="text-sm text-muted-foreground mt-1">Catat data penjualan baru</p>
      </div>
      <Suspense fallback={<Skeleton className="h-[400px] w-full max-w-2xl" />}>
        <FormContent />
      </Suspense>
    </div>
  );
}
