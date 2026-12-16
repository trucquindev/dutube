/**
 * Categories API endpoints
 */

import { get, buildQueryString } from './client';

export interface Category {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoriesListResponse {
  items: Category[];
  page: number;
  limit: number;
  total: number;
}

export interface CategoriesTreeResponse {
  id: string;
  name: string;
  slug: string;
  description?: string;
  children?: CategoriesTreeResponse[];
}

/**
 * Lấy danh sách categories với phân trang
 * GET /categories
 */
export async function getCategories(options?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<CategoriesListResponse> {
  const qs = buildQueryString({
    page: options?.page || 1,
    limit: options?.limit || 20,
    search: options?.search,
  });
  
  return get<CategoriesListResponse>(`/categories${qs}`);
}

/**
 * Lấy cây categories (hierarchical)
 * GET /categories/tree
 */
export async function getCategoriesTree(): Promise<CategoriesTreeResponse[]> {
  return get<CategoriesTreeResponse[]>(`/categories/tree`);
}

/**
 * Lấy chi tiết category theo ID
 * GET /categories/:id
 */
export async function getCategory(categoryId: string): Promise<Category> {
  return get<Category>(`/categories/${categoryId}`);
}
