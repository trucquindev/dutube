import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Playlist } from '../../lib/api/playlists';
import { playlistFields, playlistLastPage, playlistPayload, validatePlaylist } from './playlists-data';

test('playlist fields validate names and send only changes', () => {
  const playlist = { name: 'My playlist', description: null, visibility: 'private' } as Playlist;
  const saved = playlistFields(playlist);
  assert.equal(validatePlaylist(saved), null);
  assert.equal(validatePlaylist({ ...saved, name: ' ' }), 'Playlist name must be between 2 and 160 characters.');
  assert.deepEqual(playlistPayload({ ...saved, name: ' New name ', visibility: 'public' }, saved), { name: 'New name', visibility: 'public' });
  assert.deepEqual(playlistPayload(saved, saved), {});
});

test('playlist pagination handles empty and final pages', () => {
  assert.equal(playlistLastPage(0), 1);
  assert.equal(playlistLastPage(20), 1);
  assert.equal(playlistLastPage(21), 2);
});
