import { z } from 'zod';

export const createSaleSchema = z.object({
  sales_date: z
    .string()
    .min(1, 'Tanggal penjualan wajib diisi')
    .refine((val) => !isNaN(Date.parse(val)), 'Format tanggal tidak valid'),
  product_id: z
    .string()
    .uuid('Produk tidak valid'),
  quantity: z
    .number({ invalid_type_error: 'Jumlah harus berupa angka' })
    .int('Jumlah harus bilangan bulat')
    .positive('Jumlah harus lebih dari 0')
    .max(999999, 'Jumlah terlalu besar'),
  unit_price: z
    .number({ invalid_type_error: 'Harga satuan harus berupa angka' })
    .positive('Harga satuan harus lebih dari 0')
    .max(999999999, 'Harga satuan terlalu besar'),
});

export const updateSaleSchema = createSaleSchema.partial().extend({
  id: z.string().uuid('ID penjualan tidak valid'),
});

export const csvImportSchema = z.object({
  sales_date: z.string().min(1, 'Tanggal wajib diisi'),
  product_code: z.string().min(1, 'Kode produk wajib diisi'),
  quantity: z.string().refine(
    (val) => {
      const num = Number(val);
      return !isNaN(num) && Number.isInteger(num) && num > 0;
    },
    'Jumlah harus bilangan bulat positif'
  ),
  unit_price: z.string().refine(
    (val) => {
      const num = Number(val);
      return !isNaN(num) && num > 0;
    },
    'Harga satuan harus angka positif'
  ),
});

export type CreateSaleInput = z.infer<typeof createSaleSchema>;
export type UpdateSaleInput = z.infer<typeof updateSaleSchema>;
export type CSVImportRow = z.infer<typeof csvImportSchema>;
