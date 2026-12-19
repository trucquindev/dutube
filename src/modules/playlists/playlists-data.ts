import type { CreatePlaylistPayload, Playlist, UpdatePlaylistPayload } from '../../lib/api/playlists';

export interface PlaylistFields { name: string; description: string; visibility: Playlist['visibility']; }

export function playlistFields(playlist?: Playlist): PlaylistFields {
  return { name: playlist?.name ?? '', description: playlist?.description ?? '', visibility: playlist?.visibility ?? 'private' };
}

export function validatePlaylist(fields: PlaylistFields): string | null {
  if (fields.name.trim().length < 2 || fields.name.trim().length > 160) return 'Playlist name must be between 2 and 160 characters.';
  if (fields.description.length > 5000) return 'Description must be 5,000 characters or fewer.';
  return null;
}

export function playlistPayload(fields: PlaylistFields, saved?: PlaylistFields): CreatePlaylistPayload | UpdatePlaylistPayload {
  const payload: UpdatePlaylistPayload = {};
  if (!saved || fields.name.trim() !== saved.name.trim()) payload.name = fields.name.trim();
  if (!saved || fields.description.trim() !== saved.description.trim()) payload.description = fields.description.trim();
  if (!saved || fields.visibility !== saved.visibility) payload.visibility = fields.visibility;
  return payload;
}

export function playlistLastPage(total: number, limit = 20): number {
  return Math.max(1, Math.ceil(total / limit));
}
