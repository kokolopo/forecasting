'use server';

import { revalidatePath } from 'next/cache';
import { SalesRepository } from '@/lib/repositories/sales-repository';
import { ForecastRepository } from '@/lib/repositories/forecast-repository';
import { ProductRepository } from '@/lib/repositories/product-repository';
import { ARIMAEngine } from '@/lib/forecasting/arima-engine';
import { forecastConfigSchema } from '@/lib/validations/forecast';
import type { ForecastResult } from '@/types';

export async function runForecast(formData: FormData): Promise<{ data?: ForecastResult; error?: string }> {
  const rawData = {
    product_id: formData.get('product_id') as string,
    forecast_periods: Number(formData.get('forecast_periods')),
  };

  const validated = forecastConfigSchema.safeParse(rawData);
  if (!validated.success) {
    return { error: validated.error.issues[0].message };
  }

  try {
    const { product_id, forecast_periods } = validated.data;

    // Fetch product info
    const product = await ProductRepository.getById(product_id);
    if (!product) {
      return { error: 'Produk tidak ditemukan' };
    }

    // Fetch historical monthly sales
    const monthlyData = await SalesRepository.getMonthlyAggregate(product_id);
    if (monthlyData.length < 4) {
      return { error: 'Minimal 4 bulan data historis diperlukan untuk forecasting' };
    }

    // Run ARIMA forecast
    const result = await ARIMAEngine.forecast(
      monthlyData,
      product_id,
      product.product_name,
      forecast_periods
    );

    // Save forecast results to database
    const forecastRecords = result.forecasted.map((f, i) => ({
      product_id,
      forecast_period: forecast_periods,
      forecast_date: f.date + '-01',
      forecast_value: f.value,
      actual_value: null,
      upper_bound: result.confidence_intervals[i]?.upper ?? null,
      lower_bound: result.confidence_intervals[i]?.lower ?? null,
      mae: result.metrics.mae,
      mape: result.metrics.mape,
      rmse: result.metrics.rmse,
      parameters: result.parameters,
    }));

    await ForecastRepository.createMany(forecastRecords);

    revalidatePath('/forecasting');
    revalidatePath('/dashboard');

    return { data: result };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Gagal menjalankan forecast' };
  }
}

export async function runForecastAll(forecastPeriods: number): Promise<{
  results: ForecastResult[];
  errors: { product_name: string; message: string }[];
}> {
  const products = await ProductRepository.getActiveProducts();
  const results: ForecastResult[] = [];
  const errors: { product_name: string; message: string }[] = [];

  for (const product of products) {
    try {
      const monthlyData = await SalesRepository.getMonthlyAggregate(product.id);
      if (monthlyData.length < 4) {
        errors.push({
          product_name: product.product_name,
          message: `Hanya ${monthlyData.length} bulan data (minimal 4)`,
        });
        continue;
      }

      const result = await ARIMAEngine.forecast(
        monthlyData,
        product.id,
        product.product_name,
        forecastPeriods
      );

      // Save to database
      const forecastRecords = result.forecasted.map((f, i) => ({
        product_id: product.id,
        forecast_period: forecastPeriods,
        forecast_date: f.date + '-01',
        forecast_value: f.value,
        actual_value: null,
        upper_bound: result.confidence_intervals[i]?.upper ?? null,
        lower_bound: result.confidence_intervals[i]?.lower ?? null,
        mae: result.metrics.mae,
        mape: result.metrics.mape,
        rmse: result.metrics.rmse,
        parameters: result.parameters,
      }));

      await ForecastRepository.createMany(forecastRecords);
      results.push(result);
    } catch (err) {
      errors.push({
        product_name: product.product_name,
        message: err instanceof Error ? err.message : 'Forecast gagal',
      });
    }
  }

  revalidatePath('/forecasting');
  revalidatePath('/dashboard');

  return { results, errors };
}

export async function getForecasts() {
  try {
    return await ForecastRepository.getAll();
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat forecast');
  }
}

export async function getLatestForecasts(limit: number = 10) {
  try {
    return await ForecastRepository.getLatest(limit);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat forecast terbaru');
  }
}

export async function getForecastsByProduct(productId: string) {
  try {
    return await ForecastRepository.getByProduct(productId);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat forecast produk');
  }
}
