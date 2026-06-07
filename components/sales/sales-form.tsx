"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createSale } from "@/actions/sales-actions";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import type { Product } from "@/types";

interface SalesFormProps {
  products: Product[];
}

export function SalesForm({ products }: SalesFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unitPrice, setUnitPrice] = useState("");

  const selectedProduct = products.find((p) => p.id === selectedProductId);
  const totalSales = Number(quantity) * Number(unitPrice);

  function handleProductChange(productId: string) {
    setSelectedProductId(productId);
    const product = products.find((p) => p.id === productId);
    if (product) setUnitPrice(String(product.price));
  }

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    try {
      const result = await createSale(formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.success);
        router.push("/sales");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="border border-border/50 shadow-sm max-w-2xl">
      <CardHeader>
        <CardTitle className="text-lg">Form Penjualan</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sales_date">Tanggal Penjualan</Label>
              <Input id="sales_date" name="sales_date" type="date" required disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label>Produk</Label>
              <Select name="product_id" value={selectedProductId} onValueChange={(val) => val && handleProductChange(val)} required>
                <SelectTrigger><SelectValue placeholder="Pilih produk" /></SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.product_name} ({p.product_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Jumlah (unit)</Label>
              <Input
                id="quantity" name="quantity" type="number" placeholder="0" min={1}
                value={quantity} onChange={(e) => setQuantity(e.target.value)}
                required disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unit_price">Harga Satuan (Rp)</Label>
              <Input
                id="unit_price" name="unit_price" type="number" placeholder="0" min={1}
                value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)}
                required disabled={isLoading}
              />
              {selectedProduct && (
                <p className="text-xs text-muted-foreground">
                  Harga default: {formatCurrency(selectedProduct.price)}
                </p>
              )}
            </div>
          </div>

          {totalSales > 0 && (
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
              <p className="text-sm text-muted-foreground">Total Penjualan</p>
              <p className="text-xl font-bold text-primary">{formatCurrency(totalSales)}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={isLoading} className="min-w-[120px]">
              {isLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Menyimpan...</> : "Simpan"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoading}>Batal</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
