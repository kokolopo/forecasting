import { notFound } from "next/navigation";
import { getProductById } from "@/actions/product-actions";
import { ProductForm } from "@/components/products/product-form";

export const metadata = {
  title: "Edit Produk",
};

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Produk</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Perbarui informasi produk
        </p>
      </div>
      <ProductForm product={product} />
    </div>
  );
}
