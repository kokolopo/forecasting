'use server';

import { revalidatePath } from 'next/cache';
import { ProductRepository } from '@/lib/repositories/product-repository';
import { createProductSchema, updateProductSchema } from '@/lib/validations/product';
import type { ProductFilters } from '@/types';

export async function getProducts(filters: ProductFilters = {}) {
  try {
    return await ProductRepository.getAll(filters);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat produk');
  }
}

export async function getProductById(id: string) {
  try {
    return await ProductRepository.getById(id);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat produk');
  }
}

export async function getActiveProducts() {
  try {
    return await ProductRepository.getActiveProducts();
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : 'Gagal memuat produk aktif');
  }
}

export async function createProduct(formData: FormData) {
  const rawData = {
    product_code: formData.get('product_code') as string,
    product_name: formData.get('product_name') as string,
    category: formData.get('category') as string,
    brand: formData.get('brand') as string,
    price: Number(formData.get('price')),
    status: (formData.get('status') as string) || 'active',
  };

  const validated = createProductSchema.safeParse(rawData);
  if (!validated.success) {
    return { error: validated.error.issues[0].message };
  }

  try {
    await ProductRepository.create(validated.data);
    revalidatePath('/products');
    return { success: 'Produk berhasil ditambahkan' };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Gagal menambahkan produk' };
  }
}

export async function updateProduct(formData: FormData) {
  const rawData = {
    id: formData.get('id') as string,
    product_code: formData.get('product_code') as string,
    product_name: formData.get('product_name') as string,
    category: formData.get('category') as string,
    brand: formData.get('brand') as string,
    price: Number(formData.get('price')),
    status: formData.get('status') as string,
  };

  const validated = updateProductSchema.safeParse(rawData);
  if (!validated.success) {
    return { error: validated.error.issues[0].message };
  }

  try {
    const { id, ...updates } = validated.data;
    await ProductRepository.update(id, updates);
    revalidatePath('/products');
    return { success: 'Produk berhasil diperbarui' };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Gagal memperbarui produk' };
  }
}

export async function deleteProduct(id: string) {
  try {
    await ProductRepository.delete(id);
    revalidatePath('/products');
    return { success: 'Produk berhasil dihapus' };
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Gagal menghapus produk' };
  }
}

export async function getCategories() {
  try {
    return await ProductRepository.getCategories();
  } catch {
    return [];
  }
}

export async function getBrands() {
  try {
    return await ProductRepository.getBrands();
  } catch {
    return [];
  }
}
