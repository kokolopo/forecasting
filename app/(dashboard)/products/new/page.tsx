import { ProductForm } from "@/components/products/product-form";

export const metadata = {
  title: "Tambah Produk",
};

export default function NewProductPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tambah Produk</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Tambahkan produk Handy Talky baru ke katalog
        </p>
      </div>
      <ProductForm />
    </div>
  );
}
