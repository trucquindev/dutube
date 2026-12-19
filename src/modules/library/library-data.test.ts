import assert from 'node:assert/strict';
import { test } from 'node:test';
import { libraryPlaylists } from './library-data';

test('library combines playlists from all owned channels and sorts newest first', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async input => {
    const path = new URL(String(input)).pathname;
    if (path.endsWith('/channels/my')) return new Response(JSON.stringify([{ id: 'one' }, { id: 'two' }]), { status: 200 });
    return new Response(JSON.stringify(path.includes('/one/') ? [{ id: 'old', updated_at: '2026-01-01' }] : [{ id: 'new', updated_at: '2026-02-01' }]), { status: 200 });
  };
  try { assert.deepEqual((await libraryPlaylists('token')).map(item => item.id), ['new', 'old']); } finally { globalThis.fetch = original; }
});
