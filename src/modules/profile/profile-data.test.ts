import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { User } from '../../lib/api/auth';
import { avatarMime, profileFields, profilePayload, validateAvatar, validateProfile } from './profile-data';

test('profile edits send only changed fields and can clear optional values', () => {
  const user = { username: 'myuser', full_name: 'My Name', bio: 'Old', avatar_url: 'https://example.com/avatar.png' } as User;
  const saved = profileFields(user);
  assert.deepEqual(profilePayload({ ...saved, fullName: ' New name ', bio: '', avatarUrl: '' }, saved), { full_name: 'New name', bio: null, avatar_url: null });
  assert.deepEqual(profilePayload(saved, saved), {});
});

test('profile and avatar validate supported values', () => {
  const fields = { username: 'myuser', fullName: '', bio: '', avatarUrl: '' };
  assert.equal(validateProfile(fields), null);
  assert.equal(validateProfile({ ...fields, username: 'ab' }), 'Username must be at least 3 characters.');
  assert.equal(validateProfile({ ...fields, avatarUrl: 'http://example.com/a.png' }), 'Avatar URL must be a valid HTTPS URL.');
  assert.equal(avatarMime({ name: 'avatar.PNG', type: '' }), 'image/png');
  assert.equal(validateAvatar({ name: 'avatar.png', type: 'image/png', size: 10 * 1024 * 1024 }), null);
  assert.equal(validateAvatar({ name: 'avatar.svg', type: 'image/svg+xml', size: 10 }), 'Choose a JPEG, PNG, WebP or GIF image.');
});
