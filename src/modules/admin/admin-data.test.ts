import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AdminVideo } from '../../lib/api/admin';
import { getAdminVideos } from '../../lib/api/admin';
import { adminCanApprove, adminLastPage, validateRejection } from './admin-data';

test('admin approval requires completed upload, ready processing and current AI result', () => {
  const video = { uploadStatus: 'completed', processingStatus: 'ready', aiModeration: { result: 'SAFE' } } as AdminVideo;
  assert.equal(adminCanApprove(video), true);
  assert.equal(adminCanApprove({ ...video, aiModeration: null }), false);
  assert.equal(adminCanApprove({ ...video, processingStatus: 'processing' }), false);
});

test('admin rejection and pagination validate required boundaries', () => {
  assert.equal(validateRejection(' '), 'Rejection reason must be between 1 and 1,000 characters.');
  assert.equal(validateRejection('Policy violation'), null);
  assert.equal(adminLastPage(0), 1);
  assert.equal(adminLastPage(21), 2);
});

test('admin list sends pending and filters through the authenticated Gateway route', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (input, init) => { const url = new URL(String(input)); assert.equal(url.pathname, '/api/v1/admin/videos/pending'); assert.equal(url.searchParams.get('search'), 'video'); assert.equal((init?.headers as Record<string,string>).Authorization, 'Bearer token'); return new Response(JSON.stringify({ items: [], page: 1, limit: 20, total: 0 }), { status: 200 }); };
  try { assert.equal((await getAdminVideos('token', { search: 'video' }, true)).total, 0); } finally { globalThis.fetch = original; }
});
