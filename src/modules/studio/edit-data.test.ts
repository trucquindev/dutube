import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Video } from '../../lib/api/videos';
import { putVideoThumbnail, type ThumbnailUpload } from '../../lib/api/videos';
import { editFields, editPayload, validateEdit, validateThumbnail } from './edit-data';

const video = { title: 'My video', description: null, visibility: 'private', thumbnail_url: null } as unknown as Video;

test('edit payload sends only changed fields and can clear a thumbnail', () => {
  const saved = editFields(video);
  assert.deepEqual(saved, { title: 'My video', description: '', visibility: 'private', thumbnailUrl: null });
  assert.deepEqual(editPayload({ ...saved, title: '  New title  ', visibility: 'public' }, saved), { title: 'New title', visibility: 'public' });
  assert.deepEqual(editPayload({ ...saved, thumbnailUrl: null }, { ...saved, thumbnailUrl: 'https://example.com/a.png' }), { thumbnailUrl: null });
  assert.deepEqual(editPayload(saved, saved), {});
});

test('validates title, description and HTTPS thumbnail URL', () => {
  const saved = editFields(video);
  assert.equal(validateEdit(saved), null);
  assert.equal(validateEdit({ ...saved, title: '  ' }), 'Title must be between 2 and 200 characters.');
  assert.equal(validateEdit({ ...saved, description: 'a'.repeat(10001) }), 'Description must be 10,000 characters or fewer.');
  assert.equal(validateEdit({ ...saved, thumbnailUrl: 'http://example.com/a.png' }), 'Thumbnail URL must be a valid HTTPS URL.');
  assert.equal(validateEdit({ ...saved, thumbnailUrl: 'https://example.com/a.png' }), null);
});

test('thumbnail supports only allowed types and 10 MiB maximum', () => {
  assert.equal(validateThumbnail({ type: 'image/png', size: 10 * 1024 * 1024 }), null);
  assert.equal(validateThumbnail({ type: 'image/gif', size: 1 }), null);
  assert.equal(validateThumbnail({ type: 'image/svg+xml', size: 2 }), 'Choose a JPEG, PNG, WebP or GIF image.');
  assert.equal(validateThumbnail({ type: 'image/png', size: 10 * 1024 * 1024 + 1 }), 'Thumbnail must be between 1 byte and 10 MiB.');
});

test('thumbnail PUT omits credentials and reports R2 CORS failures explicitly', async () => {
  const original = globalThis.fetch;
  const upload: ThumbnailUpload = { key: 'key', url: 'https://example.com/key', thumbnailUrl: 'https://example.com/key', uploadUrl: 'https://storage.example/key', expiresAt: '', method: 'PUT', headers: { 'Content-Type': 'image/png' } };
  const file = new File(['png'], 'thumb.png', { type: 'image/png' });
  try {
    globalThis.fetch = async (_url, init) => { assert.equal(init?.credentials, 'omit'); assert.equal(init?.method, 'PUT'); return new Response(null, { status: 200 }); };
    await assert.doesNotReject(putVideoThumbnail(upload, file));
    globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
    await assert.rejects(putVideoThumbnail(upload, file), (error: unknown) => (error as { code: string; message: string }).code === 'THUMBNAIL_CORS_ERROR' && (error as Error).message.includes('R2 bucket CORS'));
  } finally { globalThis.fetch = original; }
});
