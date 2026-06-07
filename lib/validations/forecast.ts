import { z } from 'zod';

export const forecastConfigSchema = z.object({
  product_id: z
    .string()
    .uuid('Produk tidak valid'),
  forecast_periods: z
    .number()
    .refine(
      (val) => [1, 3, 6, 12].includes(val),
      'Periode forecast harus 1, 3, 6, atau 12 bulan'
    ) as z.ZodType<1 | 3 | 6 | 12>,
});

export type ForecastConfigInput = z.infer<typeof forecastConfigSchema>;
