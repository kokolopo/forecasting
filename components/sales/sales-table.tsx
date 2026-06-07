"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, MoreHorizontal, Trash2, ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { deleteSale } from "@/actions/sales-actions";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import { useState, useTransition } from "react";
import type { Sale, PaginatedResponse } from "@/types";

interface SalesTableProps {
  data: PaginatedResponse<Sale>;
  query?: string;
}

export function SalesTable({ data, query = "" }: SalesTableProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState(query);
  const [isPending, startTransition] = useTransition();

  const currentSortOrder = searchParams.get("sort_order") || "desc";

  function handleSearch(value: string) {
    setSearch(value);
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set("query", value);
    } else {
      params.delete("query");
    }
    params.delete("page");
    startTransition(() => {
      router.push(`/sales?${params.toString()}`);
    });
  }

  function handlePageChange(page: number) {
    startTransition(() => {
      const params = new URLSearchParams(window.location.search);
      params.set("page", String(page));
      router.push(`/sales?${params.toString()}`);
    });
  }

  function handleSort() {
    startTransition(() => {
      const params = new URLSearchParams(window.location.search);
      params.set("sort_order", currentSortOrder === "desc" ? "asc" : "desc");
      router.push(`/sales?${params.toString()}`);
    });
  }

  async function handleDelete() {
    if (!deleteId) return;
    const result = await deleteSale(deleteId);
    if (result.error) toast.error(result.error);
    else toast.success(result.success);
    setDeleteId(null);
  }

  return (
    <>
      <Card className="border border-border/50 shadow-sm">
        <CardContent className="p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Cari transaksi..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="rounded-lg border border-border/50 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="font-semibold">
                    <Button variant="ghost" className="-ml-4 h-8 data-[state=open]:bg-accent" onClick={handleSort}>
                      <span>Tanggal</span>
                      {currentSortOrder === "desc" ? (
                        <ArrowDown className="ml-2 h-4 w-4" />
                      ) : (
                        <ArrowUp className="ml-2 h-4 w-4" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="font-semibold">Produk</TableHead>
                  <TableHead className="font-semibold text-right">Qty</TableHead>
                  <TableHead className="font-semibold text-right hidden sm:table-cell">Harga Satuan</TableHead>
                  <TableHead className="font-semibold text-right">Total</TableHead>
                  <TableHead className="font-semibold w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12">
                      <p className="text-muted-foreground">Belum ada data penjualan</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  data.data.map((sale) => (
                    <TableRow key={sale.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="text-sm">
                        {formatDate(sale.sales_date, { year: "numeric", month: "short", day: "numeric" })}
                      </TableCell>
                      <TableCell className="font-medium">{sale.product?.product_name || "-"}</TableCell>
                      <TableCell className="text-right">{formatNumber(sale.quantity)}</TableCell>
                      <TableCell className="text-right hidden sm:table-cell">{formatCurrency(sale.unit_price)}</TableCell>
                      <TableCell className="text-right font-semibold">{formatCurrency(sale.total_sales)}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={() => setDeleteId(sale.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Hapus
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {data.total_pages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-sm text-muted-foreground">
                {(data.page - 1) * data.per_page + 1}-{Math.min(data.page * data.per_page, data.total)} dari {data.total}
              </p>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={() => handlePageChange(data.page - 1)} disabled={data.page <= 1 || isPending}>Sebelumnya</Button>
                <Button variant="outline" size="sm" onClick={() => handlePageChange(data.page + 1)} disabled={data.page >= data.total_pages || isPending}>Berikutnya</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data Penjualan?</AlertDialogTitle>
            <AlertDialogDescription>Data penjualan yang dihapus tidak dapat dikembalikan.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-white hover:bg-destructive/90">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
