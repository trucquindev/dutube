import type { PublicVideoQuery } from '../../lib/api/videos';

export type SearchSort = 'latest' | 'newest' | 'title';
export interface SearchValues { q: string; type: 'videos' | 'channels'; sort: SearchSort; categoryId: string; page: number; }

export function searchParams(values: Record<string, string | string[] | undefined>): SearchValues {
  const value = (key: string) => typeof values[key] === 'string' ? values[key] as string : '';
  const page = Number(value('page'));
  return { q: value('q').trim().slice(0, 100), type: value('type') === 'channels' ? 'channels' : 'videos', sort: value('sort') === 'newest' || value('sort') === 'title' ? value('sort') as SearchSort : 'latest', categoryId: value('categoryId'), page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}

export function searchHref(values: SearchValues): string {
  const params = new URLSearchParams();
  if (values.q) params.set('q', values.q);
  if (values.type !== 'videos') params.set('type', values.type);
  if (values.sort !== 'latest') params.set('sort', values.sort);
  if (values.categoryId) params.set('categoryId', values.categoryId);
  if (values.page > 1) params.set('page', String(values.page));
  const query = params.toString();
  return query ? `/search?${query}` : '/search';
}

export function searchVideoQuery(values: SearchValues): PublicVideoQuery {
  return { page: values.page, limit: 12, categoryId: values.categoryId || undefined, sortBy: values.sort === 'newest' ? 'createdAt' : values.sort === 'title' ? 'title' : 'publishedAt', sortOrder: values.sort === 'title' ? 'ASC' : 'DESC' };
}

export function searchLastPage(total: number, limit = 12): number {
  return Math.max(1, Math.ceil(total / limit));
}
