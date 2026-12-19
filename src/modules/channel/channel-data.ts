import { getChannel, getChannelBySlug, type Channel, type UpdateChannelPayload } from '../../lib/api/channels';

export function resolveChannel(identifier: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier) ? getChannel(identifier) : getChannelBySlug(identifier);
}

export function channelLastPage(total: number, limit: number) {
  return Math.max(1, Math.ceil(total / limit));
}

export interface ChannelEditFields { name: string; slug: string; description: string; bannerUrl: string; }

export function channelEditFields(channel: Channel): ChannelEditFields {
  return { name: channel.name, slug: channel.slug, description: channel.description ?? '', bannerUrl: channel.banner_url ?? '' };
}

export function channelEditPayload(current: ChannelEditFields, saved: ChannelEditFields): UpdateChannelPayload {
  const payload: UpdateChannelPayload = {};
  if (current.name.trim() !== saved.name.trim()) payload.name = current.name.trim();
  if (current.slug.trim() !== saved.slug.trim()) payload.slug = current.slug.trim();
  if (current.description.trim() !== saved.description.trim()) payload.description = current.description.trim() || null;
  if (current.bannerUrl.trim() !== saved.bannerUrl.trim()) payload.bannerUrl = current.bannerUrl.trim() || null;
  return payload;
}

export function validateChannelEdit(fields: ChannelEditFields): string | null {
  if (fields.name.trim().length < 2 || fields.name.trim().length > 120) return 'Channel name must be between 2 and 120 characters.';
  if (fields.slug.trim().length < 2 || fields.slug.trim().length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.slug.trim())) return 'Slug must be 2–160 lowercase letters, numbers or single hyphens.';
  if (fields.description.length > 5000) return 'Description must be 5,000 characters or fewer.';
  if (fields.bannerUrl.trim()) {
    if (!channelBannerValid(fields.bannerUrl)) return 'Banner URL must be a valid HTTP or HTTPS URL.';
    if (fields.bannerUrl.trim().length > 2048) return 'Banner URL must be 2,048 characters or fewer.';
  }
  return null;
}

export function channelBannerValid(value: string): boolean {
  try { const url = new URL(value.trim()); return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname); }
  catch { return false; }
}

export const channelBannerMaxSize = 10 * 1024 * 1024;
const bannerTypes: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };

export function channelBannerMime(file: { name: string; type: string }): string | null {
  if (file.type && file.type !== 'application/octet-stream') return Object.values(bannerTypes).includes(file.type) ? file.type : null;
  return bannerTypes[file.name.split('.').pop()?.toLowerCase() ?? ''] ?? null;
}

export function validateChannelBanner(file: { name: string; type: string; size: number }): string | null {
  if (!channelBannerMime(file)) return 'Choose a JPEG, PNG, WebP or GIF image.';
  if (file.size < 1 || file.size > channelBannerMaxSize) return 'Banner must be between 1 byte and 10 MiB.';
  return null;
}
