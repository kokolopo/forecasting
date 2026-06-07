"use client";

import { useState } from "react";
import { FileText, FileSpreadsheet, Loader2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import type { Product } from "@/types";

interface ReportsClientProps {
  products: Product[];
}

export function ReportsClient({ products }: ReportsClientProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportType, setReportType] = useState("pdf");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("all");

  async function handleGenerate() {
    if (!dateFrom || !dateTo) {
      toast.error("Pilih rentang tanggal");
      return;
    }

    setIsGenerating(true);
    try {
      const params = new URLSearchParams({
        type: reportType,
        date_from: dateFrom,
        date_to: dateTo,
        ...(selectedProduct !== "all" && { product_id: selectedProduct }),
      });

      const response = await fetch(`/api/reports?${params.toString()}`);

      if (!response.ok) {
        throw new Error("Gagal membuat laporan");
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `laporan_penjualan_${dateFrom}_${dateTo}.${reportType === "pdf" ? "pdf" : "xlsx"}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success("Laporan berhasil dibuat");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal membuat laporan");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Laporan</h1>
        <p className="text-sm text-muted-foreground mt-1">Generate laporan penjualan dan forecast</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration */}
        <Card className="border border-border/50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Konfigurasi Laporan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Format Laporan</Label>
              <Select value={reportType} onValueChange={(val) => val && setReportType(val)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pdf">PDF Report</SelectItem>
                  <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Dari Tanggal</Label>
                <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Sampai Tanggal</Label>
                <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Produk</Label>
              <Select value={selectedProduct} onValueChange={(val) => val && setSelectedProduct(val)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Produk</SelectItem>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>{p.product_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button onClick={handleGenerate} disabled={isGenerating} className="w-full gap-2">
              {isGenerating ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Membuat Laporan...</>
              ) : (
                <><Download className="w-4 h-4" />Generate Laporan</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Report Types Info */}
        <div className="space-y-4">
          <Card className="border border-border/50 shadow-sm hover:border-primary/30 transition-colors cursor-default">
            <CardContent className="p-5 flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-400/10 flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">PDF Report</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Laporan lengkap dengan ringkasan penjualan, grafik tren, dan data forecast.
                  Cocok untuk presentasi dan dokumentasi.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-border/50 shadow-sm hover:border-primary/30 transition-colors cursor-default">
            <CardContent className="p-5 flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-400/10 flex items-center justify-center flex-shrink-0">
                <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Excel Spreadsheet</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Data mentah penjualan dan forecast dalam format spreadsheet.
                  Cocok untuk analisis lanjutan dan pengolahan data.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
