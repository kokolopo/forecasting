import { createClient } from '@/lib/supabase/server';
import type { Forecast } from '@/types';

export class ForecastRepository {
  static async getAll(): Promise<Forecast[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('forecasts')
      .select('*, product:products(id, product_name, product_code, brand)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Failed to fetch forecasts: ${error.message}`);
    return data as Forecast[];
  }

  static async getById(id: string): Promise<Forecast | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('forecasts')
      .select('*, product:products(*)')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch forecast: ${error.message}`);
    }
    return data as Forecast;
  }

  static async getByProduct(productId: string): Promise<Forecast[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('forecasts')
      .select('*, product:products(id, product_name, product_code, brand)')
      .eq('product_id', productId)
      .order('forecast_date', { ascending: true });

    if (error) throw new Error(`Failed to fetch forecasts: ${error.message}`);
    return data as Forecast[];
  }

  static async getLatest(limit: number = 10): Promise<Forecast[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('forecasts')
      .select('*, product:products(id, product_name, product_code, brand)')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) throw new Error(`Failed to fetch latest forecasts: ${error.message}`);
    return data as Forecast[];
  }

  static async create(forecast: Omit<Forecast, 'id' | 'created_at' | 'product'>): Promise<Forecast> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('forecasts')
      .insert(forecast)
      .select('*, product:products(id, product_name, product_code, brand)')
      .single();

    if (error) throw new Error(`Failed to create forecast: ${error.message}`);
    return data as Forecast;
  }

  static async createMany(forecasts: Omit<Forecast, 'id' | 'created_at' | 'product'>[]): Promise<Forecast[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('forecasts')
      .insert(forecasts)
      .select('*, product:products(id, product_name, product_code, brand)');

    if (error) throw new Error(`Failed to create forecasts: ${error.message}`);
    return data as Forecast[];
  }

  static async deleteByProduct(productId: string): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase
      .from('forecasts')
      .delete()
      .eq('product_id', productId);

    if (error) throw new Error(`Failed to delete forecasts: ${error.message}`);
  }

  static async getLatestForecastValue(productId: string): Promise<number | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('forecasts')
      .select('forecast_value')
      .eq('product_id', productId)
      .order('forecast_date', { ascending: false })
      .limit(1)
      .single();

    if (error) return null;
    return (data as { forecast_value: number }).forecast_value;
  }
}
