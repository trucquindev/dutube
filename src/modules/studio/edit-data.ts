import type { UpdateVideoPayload, Video } from '../../lib/api/videos';

export interface EditFields { title: string; description: string; visibility: Video['visibility']; thumbnailUrl: string | null; }

export const thumbnailMaxSize = 10 * 1024 * 1024;
const thumbnailTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export function editFields(video: Video): EditFields {
  return { title: video.title, description: video.description ?? '', visibility: video.visibility, thumbnailUrl: video.thumbnail_url ?? null };
}

export function editPayload(current: EditFields, saved: EditFields): UpdateVideoPayload {
  const payload: UpdateVideoPayload = {};
  if (current.title !== saved.title) payload.title = current.title.trim();
  if (current.description !== saved.description) payload.description = current.description.trim();
  if (current.visibility !== saved.visibility) payload.visibility = current.visibility;
  if (current.thumbnailUrl !== saved.thumbnailUrl) payload.thumbnailUrl = current.thumbnailUrl;
  return payload;
}

export function validateEdit(fields: EditFields): string | null {
  if (fields.title.trim().length < 2 || fields.title.trim().length > 200) return 'Title must be between 2 and 200 characters.';
  if (fields.description.length > 10000) return 'Description must be 10,000 characters or fewer.';
  if (fields.thumbnailUrl) {
    try { const url = new URL(fields.thumbnailUrl); if (url.protocol !== 'https:' || !url.hostname) return 'Thumbnail URL must be a valid HTTPS URL.'; }
    catch { return 'Thumbnail URL must be a valid HTTPS URL.'; }
    if (fields.thumbnailUrl.length > 2048) return 'Thumbnail URL must be 2,048 characters or fewer.';
  }
  return null;
}

export function validateThumbnail(file: { type: string; size: number }): string | null {
  if (!thumbnailTypes.has(file.type)) return 'Choose a JPEG, PNG, WebP or GIF image.';
  if (file.size < 1 || file.size > thumbnailMaxSize) return 'Thumbnail must be between 1 byte and 10 MiB.';
  return null;
}
