import type { ProfilePayload, User } from '../../lib/api/auth';

export interface ProfileFields { username: string; fullName: string; bio: string; avatarUrl: string; }
export const avatarMaxSize = 10 * 1024 * 1024;
const imageTypes: Record<string,string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };

export function profileFields(user: User): ProfileFields {
  return { username: user.username, fullName: user.full_name ?? '', bio: user.bio ?? '', avatarUrl: user.avatar_url ?? '' };
}

export function profilePayload(current: ProfileFields, saved: ProfileFields): ProfilePayload {
  const payload: ProfilePayload = {};
  if (current.username.trim() !== saved.username.trim()) payload.username = current.username.trim();
  if (current.fullName.trim() !== saved.fullName.trim()) payload.full_name = current.fullName.trim() || null;
  if (current.bio.trim() !== saved.bio.trim()) payload.bio = current.bio.trim() || null;
  if (current.avatarUrl.trim() !== saved.avatarUrl.trim()) payload.avatar_url = current.avatarUrl.trim() || null;
  return payload;
}

export function avatarMime(file: { name: string; type: string }): string | null {
  if (file.type && file.type !== 'application/octet-stream') return Object.values(imageTypes).includes(file.type) ? file.type : null;
  return imageTypes[file.name.split('.').pop()?.toLowerCase() ?? ''] ?? null;
}

export function validateAvatar(file: { name: string; type: string; size: number }): string | null {
  if (!avatarMime(file)) return 'Choose a JPEG, PNG, WebP or GIF image.';
  if (file.size < 1 || file.size > avatarMaxSize) return 'Avatar must be between 1 byte and 10 MiB.';
  return null;
}

export function validateProfile(fields: ProfileFields): string | null {
  if (fields.username.trim().length < 3) return 'Username must be at least 3 characters.';
  if (fields.fullName.length > 120) return 'Full name must be 120 characters or fewer.';
  if (fields.bio.length > 5000) return 'Bio must be 5,000 characters or fewer.';
  if (fields.avatarUrl.trim()) {
    try { const url = new URL(fields.avatarUrl.trim()); if (url.protocol !== 'https:' || !url.hostname) return 'Avatar URL must be a valid HTTPS URL.'; } catch { return 'Avatar URL must be a valid HTTPS URL.'; }
    if (fields.avatarUrl.trim().length > 2048) return 'Avatar URL must be 2,048 characters or fewer.';
  }
  return null;
}
