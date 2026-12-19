import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Video } from '../../lib/api/videos';
import { contentLastPage, contentQuery, contentState, emptyContentFilters } from './content-data';

const video = (overrides: Partial<Video> = {}) => ({ status: 'draft', moderation_status: 'pending', processing_status: 'pending', ...overrides } as Video);

test('content query sends only active filters and trims search', () => {
  assert.deepEqual(contentQuery(emptyContentFilters, 1, 20), { page: 1, limit: 20 });
  assert.deepEqual(contentQuery({ search: '  hello  ', status: 'published', moderationStatus: 'approved', processingStatus: 'ready' }, 2, 10), { page: 2, limit: 10, search: 'hello', status: 'published', moderationStatus: 'approved', processingStatus: 'ready' });
});

test('content states show failures and processing before generic draft state', () => {
  assert.equal(contentState(video()).label, 'Draft');
  assert.equal(contentState(video({ status: 'archived' })).label, 'Archived');
  assert.equal(contentState(video({ moderation_status: 'rejected' })).label, 'Needs review');
  assert.equal(contentState(video({ processing_status: 'failed' })).label, 'Processing failed');
  assert.equal(contentState(video({ processing_status: 'processing' })).label, 'Processing');
  assert.equal(contentState(video({ status: 'published' })).label, 'Published');
});

test('pagination has at least one page and handles final-page deletion', () => {
  assert.equal(contentLastPage(0, 20), 1);
  assert.equal(contentLastPage(20, 20), 1);
  assert.equal(contentLastPage(21, 20), 2);
  assert.equal(contentLastPage(40, 20), 2);
});
