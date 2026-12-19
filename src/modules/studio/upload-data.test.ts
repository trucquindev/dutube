import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defaultVideoTitle, imageMime, uploadProgress, validateUpload, videoMime } from './upload-data';

test('infers video MIME from known extensions and rejects conflicts', () => {
  assert.equal(videoMime({ name: 'video.mp4', type: '' }), 'video/mp4');
  assert.equal(videoMime({ name: 'video.mkv', type: 'application/octet-stream' }), 'video/x-matroska');
  assert.equal(videoMime({ name: 'video.mov', type: 'video/quicktime' }), 'video/quicktime');
  assert.equal(videoMime({ name: 'video.mp4', type: 'video/webm' }), null);
  assert.equal(videoMime({ name: 'video.svg', type: 'image/svg+xml' }), null);
});

test('validates upload metadata and derives the initial title', () => {
  const file = { name: 'my_video.mp4', type: 'video/mp4', size: 10 };
  assert.equal(defaultVideoTitle(file.name), 'my video');
  assert.equal(validateUpload(file, 'My video', ''), null);
  assert.equal(validateUpload(null, 'My video', ''), 'Choose a video file first.');
  assert.equal(validateUpload(file, ' ', ''), 'Title must be between 2 and 200 characters.');
  assert.equal(validateUpload({ ...file, size: 5 * 1024 * 1024 * 1024 + 1 }, 'My video', ''), 'Video must be between 1 byte and 5 GiB.');
});

test('normalizes thumbnail MIME and combines upload progress', () => {
  assert.equal(imageMime({ name: 'thumb.PNG', type: '' }), 'image/png');
  assert.equal(imageMime({ name: 'thumb.svg', type: 'image/svg+xml' }), null);
  assert.equal(uploadProgress(0.5), 50);
  assert.equal(uploadProgress(0.5, 1), 55);
});
