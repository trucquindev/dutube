import assert from 'node:assert/strict';
import { test } from 'node:test';
import { historyGroup, historyLastPage, historyVideo, historyWatchHref, searchWatchHistory } from './history-data';

test('history links continue at the saved position but restart completed videos', () => {
  assert.equal(historyWatchHref('video', 42, 0.4), '/watch/video?t=42');
  assert.equal(historyWatchHref('video', 120, 1), '/watch/video');
  assert.equal(historyWatchHref('video', 0, 0), '/watch/video');
});

test('history groups dates and handles final-page deletion', () => {
  const now = new Date('2026-12-19T12:00:00Z');
  assert.equal(historyGroup('2026-12-19T08:00:00Z', now), 'Today');
  assert.equal(historyGroup('2026-12-18T08:00:00Z', now), 'Yesterday');
  assert.equal(historyLastPage(0), 1);
  assert.equal(historyLastPage(21), 2);
});

test('history falls back to owner video and handles unavailable videos explicitly', async () => {
  const original = globalThis.fetch;
  const paths: string[] = [];
  globalThis.fetch = async input => { const path = new URL(String(input)).pathname; paths.push(path); if (path.includes('/my/')) return new Response(JSON.stringify({ id: 'video' }), { status: 200 }); return new Response('{}', { status: 404 }); };
  try {
    assert.deepEqual(await historyVideo('video', 'token'), { id: 'video' });
    assert.deepEqual(paths, ['/api/v1/videos/video', '/api/v1/videos/my/video']);
  } finally { globalThis.fetch = original; }
  globalThis.fetch = async () => new Response('{}', { status: 404 });
  try { assert.equal(await historyVideo('gone', 'token'), null); } finally { globalThis.fetch = original; }
});

test('history search checks every page and matches titles or channel names', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async input => {
    const url = new URL(String(input));
    if (url.pathname.endsWith('/history')) return new Response(JSON.stringify({ items: url.searchParams.get('page') === '1' ? [{ videoId: 'first' }] : [{ videoId: 'second' }], totalPages: 2 }), { status: 200 });
    if (url.pathname.endsWith('/channels/channel')) return new Response(JSON.stringify({ name: 'Matching channel' }), { status: 200 });
    return new Response(JSON.stringify({ id: url.pathname.split('/').pop(), title: url.pathname.endsWith('first') ? 'Matching title' : 'Other', description: '', channel_id: 'channel' }), { status: 200 });
  };
  try {
    assert.deepEqual(await searchWatchHistory('token', 'matching'), [{ videoId: 'first' }, { videoId: 'second' }]);
  } finally { globalThis.fetch = original; }
});
