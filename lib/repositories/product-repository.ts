import { createClient } from '@/lib/supabase/server';
import type { Product, ProductFilters, PaginatedResponse } from '@/types';

export class ProductRepository {
  static async getAll(filters: ProductFilters = {}): Promise<PaginatedResponse<Product>> {
    const supabase = await createClient();
    const {
      query = '',
      page = 1,
      per_page = 10,
      sort_by = 'created_at',
      sort_order = 'desc',
      category,
      brand,
      status,
    } = filters;

    let queryBuilder = supabase
      .from('products')
      .select('*', { count: 'exact' });

    // Apply filters
    if (query) {
      queryBuilder = queryBuilder.or(
        `product_name.ilike.%${query}%,product_code.ilike.%${query}%`
      );
    }
    if (category) {
      queryBuilder = queryBuilder.eq('category', category);
    }
    if (brand) {
      queryBuilder = queryBuilder.eq('brand', brand);
    }
    if (status) {
      queryBuilder = queryBuilder.eq('status', status);
    }

    // Apply sorting
    queryBuilder = queryBuilder.order(sort_by, { ascending: sort_order === 'asc' });

    // Apply pagination
    const from = (page - 1) * per_page;
    const to = from + per_page - 1;
    queryBuilder = queryBuilder.range(from, to);

    const { data, error, count } = await queryBuilder;

    if (error) throw new Error(`Failed to fetch products: ${error.message}`);

    return {
      data: data as Product[],
      total: count ?? 0,
      page,
      per_page,
      total_pages: Math.ceil((count ?? 0) / per_page),
    };
  }

  static async getById(id: string): Promise<Product | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch product: ${error.message}`);
    }

    return data as Product;
  }

  static async getByCode(productCode: string): Promise<Product | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('product_code', productCode)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch product: ${error.message}`);
    }

    return data as Product;
  }

  static async create(product: Omit<Product, 'id' | 'created_at' | 'updated_at'>): Promise<Product> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single();

    if (error) throw new Error(`Failed to create product: ${error.message}`);
    return data as Product;
  }

  static async update(id: string, updates: Partial<Omit<Product, 'id' | 'created_at' | 'updated_at'>>): Promise<Product> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(`Failed to update product: ${error.message}`);
    return data as Product;
  }

  static async delete(id: string): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`Failed to delete product: ${error.message}`);
  }

  static async getActiveProducts(): Promise<Product[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('status', 'active')
      .order('product_name');

    if (error) throw new Error(`Failed to fetch active products: ${error.message}`);
    return data as Product[];
  }

  static async getCategories(): Promise<string[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .select('category')
      .order('category');

    if (error) throw new Error(`Failed to fetch categories: ${error.message}`);
    return [...new Set((data as { category: string }[]).map((d) => d.category))];
  }

  static async getBrands(): Promise<string[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('products')
      .select('brand')
      .order('brand');

    if (error) throw new Error(`Failed to fetch brands: ${error.message}`);
    return [...new Set((data as { brand: string }[]).map((d) => d.brand))];
  }
}
