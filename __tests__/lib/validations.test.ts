import { createProductSchema } from '../../lib/validations/product';
import { createSaleSchema } from '../../lib/validations/sales';

describe('Validations', () => {
  describe('Product Validation', () => {
    it('should pass with valid data', () => {
      const validData = {
        product_code: 'HT-001',
        product_name: 'Handy Talky V1',
        category: 'Radio',
        brand: 'Baofeng',
        price: 150000,
        status: 'active',
      };
      const result = createProductSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should fail with invalid product_code', () => {
      const invalidData = {
        product_code: 'ht 001', // Lowercase and space not allowed
        product_name: 'Handy Talky V1',
        category: 'Radio',
        brand: 'Baofeng',
        price: 150000,
        status: 'active',
      };
      const result = createProductSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Kode produk hanya boleh huruf kapital, angka, dan strip');
      }
    });

    it('should fail with negative price', () => {
      const invalidData = {
        product_code: 'HT-001',
        product_name: 'Handy Talky V1',
        category: 'Radio',
        brand: 'Baofeng',
        price: -50000,
        status: 'active',
      };
      const result = createProductSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Harga harus lebih dari 0');
      }
    });
  });

  describe('Sales Validation', () => {
    it('should pass with valid data', () => {
      const validData = {
        sales_date: '2023-01-01',
        product_id: '123e4567-e89b-12d3-a456-426614174000',
        quantity: 5,
        unit_price: 150000,
      };
      const result = createSaleSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should fail with non-UUID product_id', () => {
      const invalidData = {
        sales_date: '2023-01-01',
        product_id: 'not-a-uuid',
        quantity: 5,
        unit_price: 150000,
      };
      const result = createSaleSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('Produk tidak valid');
      }
    });

    it('should fail with invalid date', () => {
      const invalidData = {
        sales_date: 'not-a-date',
        product_id: '123e4567-e89b-12d3-a456-426614174000',
        quantity: 5,
        unit_price: 150000,
      };
      const result = createSaleSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });
});
