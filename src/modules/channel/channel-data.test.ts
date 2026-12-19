import assert from 'node:assert/strict';
import { test } from 'node:test';
import { channelBannerMime, channelBannerValid, channelEditFields, channelEditPayload, channelLastPage, resolveChannel, validateChannelBanner, validateChannelEdit } from './channel-data';
import { completeChannelBanner, getChannelPlaylists, getChannelVideos, initChannelBanner, putChannelBanner, type Channel, type ChannelBannerUpload } from '../../lib/api/channels';

test('resolves UUIDs and slugs through their respective channel routes', async () => {
  const original = globalThis.fetch;
  const paths: string[] = [];
  globalThis.fetch = async input => { paths.push(new URL(String(input)).pathname); return new Response(JSON.stringify({ id: 'channel' }), { status: 200 }); };
  try {
    await resolveChannel('439445e7-661d-42f7-97df-792eee3a8201');
    await resolveChannel('my-channel');
    assert.deepEqual(paths, ['/api/v1/channels/439445e7-661d-42f7-97df-792eee3a8201', '/api/v1/channels/slug/my-channel']);
  } finally { globalThis.fetch = original; }
});

test('preserves camelCase channel video items and the direct playlist array', async () => {
  const original = globalThis.fetch;
  globalThis.fetch = async input => new Response(JSON.stringify(String(input).includes('/videos?') ? { items: [{ id: 'video', channelId: 'channel', title: 'Video', thumbnailUrl: null, durationSeconds: 30, publishedAt: null, createdAt: '2026-01-01' }], total: 13 } : [{ id: 'playlist', name: 'Playlist' }]), { status: 200 });
  try {
    const videos = await getChannelVideos('channel', { page: 2, limit: 12 });
    assert.equal(videos.total, 13);
    assert.equal(videos.items[0].channelId, 'channel');
    assert.equal(videos.items[0].durationSeconds, 30);
    assert.deepEqual(await getChannelPlaylists('channel'), [{ id: 'playlist', name: 'Playlist' }]);
  } finally { globalThis.fetch = original; }
});

test('channel pagination handles empty and final pages', () => {
  assert.equal(channelLastPage(0, 12), 1);
  assert.equal(channelLastPage(12, 12), 1);
  assert.equal(channelLastPage(13, 12), 2);
});

test('channel edits send only changed fields and can clear description and banner', () => {
  const channel = { name: 'My channel', slug: 'my-channel', description: 'Old', banner_url: 'https://example.com/banner.jpg' } as Channel;
  const saved = channelEditFields(channel);
  assert.deepEqual(channelEditPayload({ ...saved, name: ' New name ', description: '', bannerUrl: '' }, saved), { name: 'New name', description: null, bannerUrl: null });
  assert.deepEqual(channelEditPayload(saved, saved), {});
});

test('validates channel name, slug and banner URL', () => {
  const fields = { name: 'My channel', slug: 'my-channel', description: '', bannerUrl: '' };
  assert.equal(validateChannelEdit(fields), null);
  assert.equal(validateChannelEdit({ ...fields, slug: 'Bad--slug' }), 'Slug must be 2–160 lowercase letters, numbers or single hyphens.');
  assert.equal(validateChannelEdit({ ...fields, name: ' ' }), 'Channel name must be between 2 and 120 characters.');
  assert.equal(validateChannelEdit({ ...fields, bannerUrl: 'javascript:alert(1)' }), 'Banner URL must be a valid HTTP or HTTPS URL.');
  assert.equal(channelBannerValid('https://example.com/banner.png'), true);
  assert.equal(channelBannerValid('not a URL'), false);
});

test('banner file supports public image MIME types and 10 MiB', () => {
  assert.equal(channelBannerMime({ name: 'banner.PNG', type: '' }), 'image/png');
  assert.equal(validateChannelBanner({ name: 'banner.png', type: 'image/png', size: 10 * 1024 * 1024 }), null);
  assert.equal(validateChannelBanner({ name: 'banner.svg', type: 'image/svg+xml', size: 2 }), 'Choose a JPEG, PNG, WebP or GIF image.');
  assert.equal(validateChannelBanner({ name: 'banner.png', type: 'image/png', size: 10 * 1024 * 1024 + 1 }), 'Banner must be between 1 byte and 10 MiB.');
});

test('banner init and completion use owner routes and PUT omits bearer credentials', async () => {
  const original = globalThis.fetch;
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = async (input, init) => { calls.push({ url: String(input), init }); return new Response(JSON.stringify({ key: 'key', url: 'https://example.com/key', bannerUrl: 'https://example.com/key', uploadUrl: 'https://storage.example/key', expiresAt: '', method: 'PUT', headers: { 'Content-Type': 'image/png' } }), { status: 200 }); };
  try {
    const upload = await initChannelBanner('channel', 'image/png', 12, 'token');
    await completeChannelBanner('channel', 'key', 'image/png', 12, 'token');
    await putChannelBanner(upload as ChannelBannerUpload, new File(['png'], 'banner.png', { type: 'image/png' }));
    assert.equal(new URL(calls[0].url).pathname, '/api/v1/channels/channel/banner/upload');
    assert.equal(new URL(calls[1].url).pathname, '/api/v1/channels/channel/banner/complete');
    assert.equal((calls[0].init?.headers as Record<string,string>).Authorization, 'Bearer token');
    assert.equal(calls[2].init?.credentials, 'omit');
    assert.equal((calls[2].init?.headers as Record<string,string>).Authorization, undefined);
  } finally { globalThis.fetch = original; }
});
