import assert from 'node:assert/strict';
import { test } from 'node:test';
import { searchHref, searchLastPage, searchParams, searchVideoQuery } from './search-data';

test('normalizes search URL parameters and defaults', () => {
  assert.deepEqual(searchParams({ q: '  hello  ', type: 'channels', sort: 'title', categoryId: 'category', page: '2' }), { q: 'hello', type: 'channels', sort: 'title', categoryId: 'category', page: 2 });
  assert.deepEqual(searchParams({ q: ['one', 'two'], type: 'other', sort: 'bad', page: '-1' }), { q: '', type: 'videos', sort: 'latest', categoryId: '', page: 1 });
});

test('builds search URLs without dropping filters or encoding query incorrectly', () => {
  assert.equal(searchHref({ q: 'hello world', type: 'videos', sort: 'newest', categoryId: 'category', page: 2 }), '/search?q=hello+world&sort=newest&categoryId=category&page=2');
  assert.equal(searchHref({ q: '', type: 'videos', sort: 'latest', categoryId: '', page: 1 }), '/search');
});

test('maps sort options to supported API fields and computes pagination', () => {
  assert.deepEqual(searchVideoQuery({ q: 'hello', type: 'videos', sort: 'title', categoryId: 'category', page: 2 }), { page: 2, limit: 12, categoryId: 'category', sortBy: 'title', sortOrder: 'ASC' });
  assert.equal(searchVideoQuery({ q: '', type: 'videos', sort: 'newest', categoryId: '', page: 1 }).sortBy, 'createdAt');
  assert.equal(searchLastPage(0), 1);
  assert.equal(searchLastPage(13), 2);
});
