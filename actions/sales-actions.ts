'use server';

import { revalidatePath } from 'next/cache';
import { SalesRepository } from '@/lib/repositories/sales-repository';
import { ProductRepository } from '@/lib/repositories/product-repository';
import { createSaleSchema } from '@/lib/validations/sales';
import type { SalesFilters } from '@/types';

export async function getSales(filters: SalesFilters = {}) {
  try {
    return await SalesRepository.getAll(filters);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat data penjualan');
  }
}

export async function getSaleById(id: string) {
  try {
    return await SalesRepository.getById(id);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat data penjualan');
  }
}

export async function createSale(formData: FormData) {
  const rawData = {
    sales_date: formData.get('sales_date') as string,
    product_id: formData.get('product_id') as string,
    quantity: Number(formData.get('quantity')),
    unit_price: Number(formData.get('unit_price')),
  };

  const validated = createSaleSchema.safeParse(rawData);
  if (!validated.success) {
    return { error: validated.error.issues[0].message };
  }

  try {
    await SalesRepository.create(validated.data);
    revalidatePath('/sales');
    revalidatePath('/dashboard');
    return { success: 'Data penjualan berhasil ditambahkan' };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Gagal menambahkan data penjualan' };
  }
}

export async function updateSale(formData: FormData) {
  const id = formData.get('id') as string;
  const updates = {
    sales_date: formData.get('sales_date') as string,
    product_id: formData.get('product_id') as string,
    quantity: Number(formData.get('quantity')),
    unit_price: Number(formData.get('unit_price')),
  };

  try {
    await SalesRepository.update(id, updates);
    revalidatePath('/sales');
    revalidatePath('/dashboard');
    return { success: 'Data penjualan berhasil diperbarui' };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Gagal memperbarui data penjualan' };
  }
}

export async function deleteSale(id: string) {
  try {
    await SalesRepository.delete(id);
    revalidatePath('/sales');
    revalidatePath('/dashboard');
    return { success: 'Data penjualan berhasil dihapus' };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Gagal menghapus data penjualan' };
  }
}

export async function importSalesCSV(
  rows: { sales_date: string; product_code: string; quantity: number; unit_price: number }[]
) {
  try {
    // Resolve product codes to IDs
    const salesData = [];
    const errors: { row: number; message: string }[] = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const product = await ProductRepository.getByCode(row.product_code);
      if (!product) {
        errors.push({ row: i + 1, message: `Kode produk "${row.product_code}" tidak ditemukan` });
        continue;
      }
      salesData.push({
        sales_date: row.sales_date,
        product_id: product.id,
        quantity: row.quantity,
        unit_price: row.unit_price,
      });
    }

    if (salesData.length === 0) {
      return {
        success: 0,
        failed: errors.length,
        errors,
      };
    }

    const result = await SalesRepository.bulkImport(salesData);
    revalidatePath('/sales');
    revalidatePath('/dashboard');

    return {
      success: result.success,
      failed: result.failed + errors.length,
      errors: [...errors, ...result.errors],
    };
  } catch (error) {
    return {
      success: 0,
      failed: rows.length,
      errors: [{ row: 0, message: error instanceof Error ? error.message : 'Import gagal' }],
    };
  }
}

export async function getMonthlyAggregate(productId: string) {
  try {
    return await SalesRepository.getMonthlyAggregate(productId);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat data agregat');
  }
}

export async function getDashboardData() {
  try {
    const [totalSales, monthlyData, distribution, productTrends] = await Promise.all([
      SalesRepository.getTotalSales(),
      SalesRepository.getAllMonthlyAggregate(),
      SalesRepository.getProductSalesDistribution(),
      SalesRepository.getMonthlyByProduct(),
    ]);

    return { totalSales, monthlyData, distribution, productTrends };
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat data dashboard');
  }
}
