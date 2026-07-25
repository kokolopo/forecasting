import { createClient } from '@/lib/supabase/server';
import type { Sale, SalesFilters, PaginatedResponse } from '@/types';

export class SalesRepository {
  static async getAll(filters: SalesFilters = {}): Promise<PaginatedResponse<Sale>> {
    const supabase = await createClient();
    const {
      query = '',
      page = 1,
      per_page = 10,
      sort_by = 'sales_date',
      sort_order = 'desc',
      product_id,
      date_from,
      date_to,
    } = filters;

    let queryBuilder = supabase
      .from('sales')
      .select(query ? '*, product:products!inner(*)' : '*, product:products(*)', { count: 'exact' });

    if (query) {
      queryBuilder = queryBuilder.or(
        `product_name.ilike.%${query}%,product_code.ilike.%${query}%`,
        { referencedTable: 'product' }
      );
    }
    if (product_id) {
      queryBuilder = queryBuilder.eq('product_id', product_id);
    }
    if (date_from) {
      queryBuilder = queryBuilder.gte('sales_date', date_from);
    }
    if (date_to) {
      queryBuilder = queryBuilder.lte('sales_date', date_to);
    }

    queryBuilder = queryBuilder.order(sort_by, { ascending: sort_order === 'asc' });

    const from = (page - 1) * per_page;
    const to = from + per_page - 1;
    queryBuilder = queryBuilder.range(from, to);

    const { data, error, count } = await queryBuilder;

    if (error) throw new Error(`Failed to fetch sales: ${error.message}`);

    return {
      data: data as Sale[],
      total: count ?? 0,
      page,
      per_page,
      total_pages: Math.ceil((count ?? 0) / per_page),
    };
  }

  static async getById(id: string): Promise<Sale | null> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('sales')
      .select('*, product:products(*)')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch sale: ${error.message}`);
    }

    return data as Sale;
  }

  static async create(sale: { sales_date: string; product_id: string; quantity: number; unit_price: number }): Promise<Sale> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('sales')
      .insert(sale)
      .select('*, product:products(*)')
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error('Transaksi untuk produk ini pada tanggal tersebut sudah ada');
      }
      throw new Error(`Failed to create sale: ${error.message}`);
    }
    return data as Sale;
  }

  static async update(id: string, updates: { sales_date?: string; product_id?: string; quantity?: number; unit_price?: number }): Promise<Sale> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('sales')
      .update(updates)
      .eq('id', id)
      .select('*, product:products(*)')
      .single();

    if (error) throw new Error(`Failed to update sale: ${error.message}`);
    return data as Sale;
  }

  static async delete(id: string): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase.from('sales').delete().eq('id', id);
    if (error) throw new Error(`Failed to delete sale: ${error.message}`);
  }

  static async bulkImport(
    sales: { sales_date: string; product_id: string; quantity: number; unit_price: number }[]
  ): Promise<{ success: number; failed: number; errors: { row: number; message: string }[] }> {
    const supabase = await createClient();
    const results = { success: 0, failed: 0, errors: [] as { row: number; message: string }[] };

    for (let i = 0; i < sales.length; i++) {
      const { error } = await supabase.from('sales').insert(sales[i]);
      if (error) {
        results.failed++;
        results.errors.push({
          row: i + 1,
          message: error.code === '23505'
            ? 'Duplikat transaksi (produk + tanggal sudah ada)'
            : error.message,
        });
      } else {
        results.success++;
      }
    }

    return results;
  }

  static async getMonthlyAggregate(productId: string): Promise<{ month: string; total_quantity: number; total_revenue: number }[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('sales')
      .select('sales_date, quantity, unit_price')
      .eq('product_id', productId)
      .order('sales_date', { ascending: true });

    if (error) throw new Error(`Failed to fetch monthly aggregate: ${error.message}`);

    // Aggregate by month
    const monthlyMap = new Map<string, { total_quantity: number; total_revenue: number }>();
    (data as { sales_date: string; quantity: number; unit_price: number }[]).forEach((sale) => {
      const month = sale.sales_date.substring(0, 7); // YYYY-MM
      const existing = monthlyMap.get(month) || { total_quantity: 0, total_revenue: 0 };
      existing.total_quantity += sale.quantity;
      existing.total_revenue += sale.quantity * sale.unit_price;
      monthlyMap.set(month, existing);
    });

    return Array.from(monthlyMap.entries())
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  static async getAllMonthlyAggregate(): Promise<{ month: string; total_quantity: number; total_revenue: number }[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('sales')
      .select('sales_date, quantity, unit_price')
      .order('sales_date', { ascending: true });

    if (error) throw new Error(`Failed to fetch sales aggregate: ${error.message}`);

    const monthlyMap = new Map<string, { total_quantity: number; total_revenue: number }>();
    (data as { sales_date: string; quantity: number; unit_price: number }[]).forEach((sale) => {
      const month = sale.sales_date.substring(0, 7);
      const existing = monthlyMap.get(month) || { total_quantity: 0, total_revenue: 0 };
      existing.total_quantity += sale.quantity;
      existing.total_revenue += sale.quantity * sale.unit_price;
      monthlyMap.set(month, existing);
    });

    return Array.from(monthlyMap.entries())
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month));
  }

  static async getTotalSales(): Promise<{ total_quantity: number; total_revenue: number }> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('sales')
      .select('quantity, unit_price');

    if (error) throw new Error(`Failed to fetch total sales: ${error.message}`);

    const rows = data as { quantity: number; unit_price: number }[];
    return {
      total_quantity: rows.reduce((sum, r) => sum + r.quantity, 0),
      total_revenue: rows.reduce((sum, r) => sum + r.quantity * r.unit_price, 0),
    };
  }

  static async getProductSalesDistribution(): Promise<{ product_name: string; total_quantity: number }[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('sales')
      .select('quantity, product:products(product_name)');

    if (error) throw new Error(`Failed to fetch distribution: ${error.message}`);

    const distMap = new Map<string, number>();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (data as any[]).forEach((sale) => {
      const name = sale.product?.product_name ?? 'Unknown';
      distMap.set(name, (distMap.get(name) || 0) + sale.quantity);
    });

    return Array.from(distMap.entries())
      .map(([product_name, total_quantity]) => ({ product_name, total_quantity }))
      .sort((a, b) => b.total_quantity - a.total_quantity);
  }

  static async getMonthlyByProduct(): Promise<{ month: string; [productName: string]: number | string }[]> {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('sales')
      .select('sales_date, quantity, product:products(product_name)')
      .order('sales_date', { ascending: true });

    if (error) throw new Error(`Failed to fetch product trends: ${error.message}`);

    // Build a map: month -> { productName -> totalQty }
    const monthProductMap = new Map<string, Map<string, number>>();
    const allProducts = new Set<string>();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (data as any[]).forEach((sale) => {
      const month = sale.sales_date.substring(0, 7);
      const productName = sale.product?.product_name ?? 'Unknown';
      allProducts.add(productName);

      if (!monthProductMap.has(month)) {
        monthProductMap.set(month, new Map());
      }
      const productMap = monthProductMap.get(month)!;
      productMap.set(productName, (productMap.get(productName) || 0) + sale.quantity);
    });

    // Convert to flat array for Recharts
    const months = Array.from(monthProductMap.keys()).sort();
    return months.map((month) => {
      const productMap = monthProductMap.get(month)!;
      const entry: { month: string; [key: string]: number | string } = { month };
      allProducts.forEach((product) => {
        entry[product] = productMap.get(product) || 0;
      });
      return entry;
    });
  }
}
