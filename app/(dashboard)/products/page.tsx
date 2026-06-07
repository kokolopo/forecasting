import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getProducts } from "@/actions/product-actions";
import { Button } from "@/components/ui/button";
import { ProductTable } from "@/components/products/product-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const metadata = {
  title: "Produk",
};

async function ProductsContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; query?: string; status?: string }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const query = params.query || "";
  const status = params.status as "active" | "inactive" | undefined;

  const result = await getProducts({
    page,
    per_page: 10,
    query,
    status,
    sort_by: "created_at",
    sort_order: "desc",
  });

  return <ProductTable data={result} query={query} currentStatus={status} />;
}

function ProductsSkeleton() {
  return (
    <Card className="border border-border/50">
      <CardHeader>
        <Skeleton className="h-10 w-full" />
      </CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; query?: string; status?: string }>;
}) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manajemen Produk</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Kelola daftar produk Handy Talky
          </p>
        </div>
        <Link href="/products/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            Tambah Produk
          </Button>
        </Link>
      </div>

      <Suspense fallback={<ProductsSkeleton />}>
        <ProductsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
