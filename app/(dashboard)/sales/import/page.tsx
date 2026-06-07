"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileText, CheckCircle, XCircle, Loader2 } from "lucide-react";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { importSalesCSV } from "@/actions/sales-actions";
import { toast } from "sonner";

interface ParsedRow {
  sales_date: string;
  product_code: string;
  quantity: string;
  unit_price: string;
}

export default function ImportPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [result, setResult] = useState<{ success: number; failed: number; errors: { row: number; message: string }[] } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setResult(null);
    Papa.parse<ParsedRow>(f, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setRows(results.data);
      },
      error: () => {
        toast.error("Gagal membaca file CSV");
      },
    });
  }, []);

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
  }

  async function handleImport() {
    if (rows.length === 0) return;
    setIsImporting(true);
    try {
      const data = rows.map((r) => ({
        sales_date: r.sales_date,
        product_code: r.product_code,
        quantity: Number(r.quantity),
        unit_price: Number(r.unit_price),
      }));
      const res = await importSalesCSV(data);
      setResult(res);
      if (res.success > 0) toast.success(`${res.success} data berhasil diimpor`);
      if (res.failed > 0) toast.error(`${res.failed} data gagal diimpor`);
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Import Data CSV</h1>
        <p className="text-sm text-muted-foreground mt-1">Upload file CSV untuk bulk import data penjualan</p>
      </div>

      {/* Upload Zone */}
      <Card className="border border-border/50 shadow-sm max-w-3xl">
        <CardContent className="p-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
              dragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
            }`}
            onClick={() => document.getElementById("csv-input")?.click()}
          >
            <input
              id="csv-input"
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm font-medium">Drag & drop file CSV atau klik untuk memilih</p>
            <p className="text-xs text-muted-foreground mt-2">Format: sales_date, product_code, quantity, unit_price</p>
          </div>

          {file && (
            <div className="mt-4 flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
              <FileText className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">{file.name}</span>
              <Badge variant="secondary">{rows.length} baris</Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview */}
      {rows.length > 0 && !result && (
        <Card className="border border-border/50 shadow-sm max-w-3xl">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Preview Data ({rows.length} baris)</CardTitle>
            <Button onClick={handleImport} disabled={isImporting} className="gap-2">
              {isImporting ? <><Loader2 className="w-4 h-4 animate-spin" />Mengimpor...</> : "Import Semua"}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border overflow-auto max-h-[400px]">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>#</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Kode Produk</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Harga</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.slice(0, 20).map((row, i) => (
                    <TableRow key={i}>
                      <TableCell className="text-xs text-muted-foreground">{i + 1}</TableCell>
                      <TableCell className="text-sm">{row.sales_date}</TableCell>
                      <TableCell className="font-mono text-xs">{row.product_code}</TableCell>
                      <TableCell className="text-right">{row.quantity}</TableCell>
                      <TableCell className="text-right">{Number(row.unit_price).toLocaleString("id-ID")}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {rows.length > 20 && (
              <p className="text-xs text-muted-foreground mt-2 text-center">Menampilkan 20 dari {rows.length} baris</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {result && (
        <Card className="border border-border/50 shadow-sm max-w-3xl">
          <CardHeader>
            <CardTitle className="text-base">Hasil Import</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle className="w-5 h-5" />
                <span className="font-semibold">{result.success} berhasil</span>
              </div>
              {result.failed > 0 && (
                <div className="flex items-center gap-2 text-destructive">
                  <XCircle className="w-5 h-5" />
                  <span className="font-semibold">{result.failed} gagal</span>
                </div>
              )}
            </div>
            {result.errors.length > 0 && (
              <div className="space-y-1">
                {result.errors.slice(0, 10).map((err, i) => (
                  <p key={i} className="text-xs text-destructive">Baris {err.row}: {err.message}</p>
                ))}
              </div>
            )}
            <Button variant="outline" onClick={() => router.push("/sales")}>Lihat Data Penjualan</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
