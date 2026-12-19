import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addWatchLater, getWatchLater, getWatchLaterStatus, removeWatchLater } from '../../lib/api/interactions';

test('watch later uses authenticated list, status and mutation routes', async () => {
  const original = globalThis.fetch;
  const calls: Array<{ path: string; method?: string; authorization?: string }> = [];
  globalThis.fetch = async (input, init) => { calls.push({ path: new URL(String(input)).pathname, method: init?.method, authorization: (init?.headers as Record<string,string>).Authorization }); return new Response(JSON.stringify({ items: [] }), { status: 200 }); };
  try {
    await getWatchLater('token', 2, 20);
    await getWatchLaterStatus('video', 'token');
    await addWatchLater('video', 'token');
    await removeWatchLater('video', 'token');
    assert.deepEqual(calls.map(call => [call.path, call.method]), [['/api/v1/interactions/users/me/watch-later', 'GET'], ['/api/v1/interactions/users/me/watch-later/video', 'GET'], ['/api/v1/interactions/users/me/watch-later/video', 'POST'], ['/api/v1/interactions/users/me/watch-later/video', 'DELETE']]);
    assert.equal(calls.every(call => call.authorization === 'Bearer token'), true);
  } finally { globalThis.fetch = original; }
});
