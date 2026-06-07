import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const searchParams = request.nextUrl.searchParams;
  const type = searchParams.get("type") || "pdf";
  const dateFrom = searchParams.get("date_from");
  const dateTo = searchParams.get("date_to");
  const productId = searchParams.get("product_id");

  if (!dateFrom || !dateTo) {
    return NextResponse.json({ error: "Date range required" }, { status: 400 });
  }

  // Fetch sales data
  let query = supabase
    .from("sales")
    .select("*, product:products(product_name, product_code, brand)")
    .gte("sales_date", dateFrom)
    .lte("sales_date", dateTo)
    .order("sales_date", { ascending: true });

  if (productId) {
    query = query.eq("product_id", productId);
  }

  const { data: sales, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Fetch forecast data
  let forecastQuery = supabase
    .from("forecasts")
    .select("*, product:products(product_name, product_code)")
    .order("forecast_date", { ascending: true });

  if (productId) {
    forecastQuery = forecastQuery.eq("product_id", productId);
  }

  const { data: forecasts } = await forecastQuery;

  if (type === "excel") {
    return generateExcel(sales || [], forecasts || [], dateFrom, dateTo);
  }

  return generatePDF(sales || [], forecasts || [], dateFrom, dateTo);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function generatePDF(sales: any[], forecasts: any[], dateFrom: string, dateTo: string) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("Laporan Penjualan HT", pageWidth / 2, 20, { align: "center" });

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Periode: ${dateFrom} s/d ${dateTo}`, pageWidth / 2, 28, { align: "center" });
  doc.text(`Dicetak: ${new Date().toLocaleDateString("id-ID")}`, pageWidth / 2, 34, { align: "center" });

  // Summary
  const totalQuantity = sales.reduce((sum: number, s: { quantity: number }) => sum + s.quantity, 0);
  const totalRevenue = sales.reduce((sum: number, s: { quantity: number; unit_price: number }) => sum + s.quantity * s.unit_price, 0);

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Ringkasan", 14, 48);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Total Transaksi: ${sales.length}`, 14, 56);
  doc.text(`Total Unit Terjual: ${totalQuantity.toLocaleString("id-ID")}`, 14, 62);
  doc.text(`Total Revenue: Rp ${totalRevenue.toLocaleString("id-ID")}`, 14, 68);

  // Sales Table
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Data Penjualan", 14, 82);

  autoTable(doc, {
    startY: 86,
    head: [["No", "Tanggal", "Produk", "Qty", "Harga Satuan", "Total"]],
    body: sales.map((s: { sales_date: string; product?: { product_name: string }; quantity: number; unit_price: number }, i: number) => [
      i + 1,
      s.sales_date,
      s.product?.product_name || "-",
      s.quantity,
      `Rp ${s.unit_price.toLocaleString("id-ID")}`,
      `Rp ${(s.quantity * s.unit_price).toLocaleString("id-ID")}`,
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [37, 99, 235] },
  });

  // Forecast Table (if available)
  if (forecasts && forecasts.length > 0) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const finalY = (doc as any).lastAutoTable?.finalY || 200;
    const startY = finalY + 15;

    if (startY > 250) doc.addPage();

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Data Forecast", 14, startY > 250 ? 20 : startY);

    autoTable(doc, {
      startY: startY > 250 ? 24 : startY + 4,
      head: [["Produk", "Tanggal", "Forecast", "Batas Bawah", "Batas Atas"]],
      body: forecasts.map((f: { product?: { product_name: string }; forecast_date: string; forecast_value: number; lower_bound?: number; upper_bound?: number }) => [
        f.product?.product_name || "-",
        f.forecast_date,
        f.forecast_value?.toLocaleString("id-ID") || "-",
        f.lower_bound?.toLocaleString("id-ID") || "-",
        f.upper_bound?.toLocaleString("id-ID") || "-",
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [245, 158, 11] },
    });
  }

  const buffer = doc.output("arraybuffer");
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename=laporan_${dateFrom}_${dateTo}.pdf`,
    },
  });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function generateExcel(sales: any[], forecasts: any[], dateFrom: string, dateTo: string) {
  const wb = XLSX.utils.book_new();

  // Sales sheet
  const salesData = sales.map((s: { sales_date: string; product?: { product_name: string; product_code: string }; quantity: number; unit_price: number }, i: number) => ({
    No: i + 1,
    Tanggal: s.sales_date,
    "Kode Produk": s.product?.product_code || "-",
    "Nama Produk": s.product?.product_name || "-",
    Qty: s.quantity,
    "Harga Satuan": s.unit_price,
    Total: s.quantity * s.unit_price,
  }));
  const ws1 = XLSX.utils.json_to_sheet(salesData);
  XLSX.utils.book_append_sheet(wb, ws1, "Data Penjualan");

  // Forecast sheet
  if (forecasts && forecasts.length > 0) {
    const forecastData = forecasts.map((f: { product?: { product_name: string }; forecast_date: string; forecast_value: number; lower_bound?: number; upper_bound?: number; mae?: number; mape?: number; rmse?: number }) => ({
      Produk: f.product?.product_name || "-",
      "Tanggal Forecast": f.forecast_date,
      "Nilai Forecast": f.forecast_value,
      "Batas Bawah": f.lower_bound || "-",
      "Batas Atas": f.upper_bound || "-",
      MAE: f.mae || "-",
      "MAPE (%)": f.mape || "-",
      RMSE: f.rmse || "-",
    }));
    const ws2 = XLSX.utils.json_to_sheet(forecastData);
    XLSX.utils.book_append_sheet(wb, ws2, "Data Forecast");
  }

  // Summary sheet
  const totalQty = sales.reduce((s: number, r: { quantity: number }) => s + r.quantity, 0);
  const totalRev = sales.reduce((s: number, r: { quantity: number; unit_price: number }) => s + r.quantity * r.unit_price, 0);
  const summaryData = [
    { Metrik: "Periode", Nilai: `${dateFrom} - ${dateTo}` },
    { Metrik: "Total Transaksi", Nilai: sales.length },
    { Metrik: "Total Unit Terjual", Nilai: totalQty },
    { Metrik: "Total Revenue", Nilai: totalRev },
    { Metrik: "Rata-rata per Transaksi", Nilai: sales.length > 0 ? Math.round(totalQty / sales.length) : 0 },
  ];
  const ws3 = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(wb, ws3, "Ringkasan");

  const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename=laporan_${dateFrom}_${dateTo}.xlsx`,
    },
  });
}
