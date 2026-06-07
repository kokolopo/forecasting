import { z } from 'zod';

export const createProductSchema = z.object({
  product_code: z
    .string()
    .min(1, 'Kode produk wajib diisi')
    .max(50, 'Kode produk maksimal 50 karakter')
    .regex(/^[A-Z0-9-]+$/, 'Kode produk hanya boleh huruf kapital, angka, dan strip'),
  product_name: z
    .string()
    .min(1, 'Nama produk wajib diisi')
    .max(200, 'Nama produk maksimal 200 karakter'),
  category: z
    .string()
    .min(1, 'Kategori wajib diisi')
    .max(100),
  brand: z
    .string()
    .min(1, 'Brand wajib diisi')
    .max(100),
  price: z
    .number({ invalid_type_error: 'Harga harus berupa angka' })
    .positive('Harga harus lebih dari 0')
    .max(999999999, 'Harga terlalu besar'),
  status: z.enum(['active', 'inactive'], {
    errorMap: () => ({ message: 'Status harus active atau inactive' }),
  }),
});

export const updateProductSchema = createProductSchema.partial().extend({
  id: z.string().uuid('ID produk tidak valid'),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
