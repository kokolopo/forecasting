import { Suspense } from "react";
import Link from "next/link";
import { Plus, Upload } from "lucide-react";
import { getSales } from "@/actions/sales-actions";
import { Button } from "@/components/ui/button";
import { SalesTable } from "@/components/sales/sales-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export const metadata = { title: "Penjualan" };

async function SalesContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; query?: string; product_id?: string; date_from?: string; date_to?: string; sort_order?: "asc" | "desc" }>;
}) {
  const params = await searchParams;
  const page = Number(params.page) || 1;
  const sort_order = params.sort_order === "asc" ? "asc" : "desc";

  const result = await getSales({
    page,
    per_page: 10,
    query: params.query,
    product_id: params.product_id,
    date_from: params.date_from,
    date_to: params.date_to,
    sort_by: "sales_date",
    sort_order,
  });

  return <SalesTable data={result} query={params.query || ""} />;
}

function SalesSkeleton() {
  return (
    <Card className="border border-border/50">
      <CardHeader><Skeleton className="h-10 w-full" /></CardHeader>
      <CardContent className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (<Skeleton key={i} className="h-14 w-full" />))}
      </CardContent>
    </Card>
  );
}

export default function SalesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; query?: string; product_id?: string; date_from?: string; date_to?: string; sort_order?: "asc" | "desc" }>;
}) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Data Penjualan</h1>
          <p className="text-sm text-muted-foreground mt-1">Kelola data penjualan Handy Talky</p>
        </div>
        <div className="flex gap-2">
          <Link href="/sales/import">
            <Button variant="outline" className="gap-2">
              <Upload className="w-4 h-4" />
              Import CSV
            </Button>
          </Link>
          <Link href="/sales/new">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Tambah Penjualan
            </Button>
          </Link>
        </div>
      </div>
      <Suspense fallback={<SalesSkeleton />}>
        <SalesContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
