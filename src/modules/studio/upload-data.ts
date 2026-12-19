export const videoMaxSize = 5 * 1024 * 1024 * 1024;
const videoTypes: Record<string, string> = { mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', mkv: 'video/x-matroska', webm: 'video/webm', avi: 'video/x-msvideo' };
const imageTypes: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };

export function videoMime(file: { name: string; type: string }): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const expected = videoTypes[ext];
  if (!expected) return null;
  if (file.type && file.type !== 'application/octet-stream' && file.type !== expected) return null;
  return expected;
}

export function imageMime(file: { name: string; type: string }): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const expected = imageTypes[ext];
  if (file.type && file.type !== 'application/octet-stream') return Object.values(imageTypes).includes(file.type) ? file.type : null;
  return expected ?? null;
}

export function defaultVideoTitle(name: string): string {
  return name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 200);
}

export function validateUpload(file: { name: string; type: string; size: number } | null, title: string, description: string): string | null {
  if (!file) return 'Choose a video file first.';
  if (!videoMime(file)) return 'Choose an MP4, M4V, MOV, MKV, WebM or AVI file with a matching type.';
  if (!file.size || file.size > videoMaxSize) return 'Video must be between 1 byte and 5 GiB.';
  if (file.name.length > 255 || /[/\\\u0000-\u001f\u007f]/.test(file.name)) return 'Filename must be a basename of at most 255 characters.';
  if (title.trim().length < 2 || title.trim().length > 200) return 'Title must be between 2 and 200 characters.';
  if (description.length > 10000) return 'Description must be 10,000 characters or fewer.';
  return null;
}

export function uploadProgress(video: number, thumbnail?: number): number {
  return Math.min(100, Math.round(thumbnail === undefined ? video * 100 : (video * 0.9 + thumbnail * 0.1) * 100));
}
