import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLikedVideos } from '../../lib/api/interactions';

test('liked videos requests authenticated pagination', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async (input, init) => { const url = new URL(String(input)); assert.equal(url.pathname, '/api/v1/interactions/users/me/liked-videos'); assert.equal(url.searchParams.get('page'), '2'); assert.equal((init?.headers as Record<string,string>).Authorization, 'Bearer token'); return new Response(JSON.stringify({ items: [{ videoId: 'video', likedAt: '2026-01-01' }], page: 2, limit: 20, total: 21, totalPages: 2 }), { status: 200 }); };
  try { assert.equal((await getLikedVideos('token', 2)).total, 21); } finally { globalThis.fetch = original; }
});
