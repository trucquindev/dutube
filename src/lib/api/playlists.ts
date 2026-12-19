/**
 * Playlists API endpoints
 */

import { get, post, patch, del, buildQueryString } from './client';
import type { ChannelVideo } from './channels';

export interface Playlist {
  id: string;
  channel_id: string;
  name: string;
  description?: string | null;
  visibility: 'public' | 'unlisted' | 'private';
  created_at: string;
  updated_at: string;
}

export interface PlaylistsListResponse {
  items: Playlist[];
  page: number;
  limit: number;
  total: number;
}

export interface PlaylistVideosResponse {
  items: ChannelVideo[];
  page?: number;
  limit?: number;
  total: number;
}

export interface CreatePlaylistPayload {
  name: string;
  description?: string;
  visibility?: 'public' | 'unlisted' | 'private';
}

export interface UpdatePlaylistPayload {
  name?: string;
  description?: string;
  visibility?: 'public' | 'unlisted' | 'private';
}

/**
 * Lấy chi tiết playlist công khai
 * GET /playlists/:id
 */
export async function getPlaylist(playlistId: string): Promise<Playlist> {
  return get<Playlist>(`/playlists/${playlistId}`);
}

export const getMyChannelPlaylists = (channelId: string, token: string) => get<Playlist[]>(`/channels/${channelId}/playlists/my`, token);
export const getMyPlaylist = (playlistId: string, token: string) => get<Playlist>(`/playlists/${playlistId}/my`, token);
export const getMyPlaylistVideos = (playlistId: string, token: string, options?: { page?: number; limit?: number; search?: string }) => get<PlaylistVideosResponse>(`/playlists/${playlistId}/my/videos${buildQueryString({ page: options?.page ?? 1, limit: options?.limit ?? 20, search: options?.search })}`, token);

/**
 * Lấy videos công khai trong playlist
 * GET /playlists/:id/videos
 */
export async function getPlaylistVideos(
  playlistId: string,
  options?: {
    page?: number;
    limit?: number;
    search?: string;
  }
): Promise<PlaylistVideosResponse> {
  const qs = buildQueryString({
    page: options?.page || 1,
    limit: options?.limit || 20,
    search: options?.search,
  });

  return get<PlaylistVideosResponse>(`/playlists/${playlistId}/videos${qs}`);
}

/**
 * Tạo playlist mới
 * POST /channels/:channelId/playlists
 */
export async function createPlaylist(
  channelId: string,
  payload: CreatePlaylistPayload,
  token: string
): Promise<Playlist> {
  return post<Playlist>(`/channels/${channelId}/playlists`, payload, token);
}

/**
 * Cập nhật playlist
 * PATCH /playlists/:id
 */
export async function updatePlaylist(
  playlistId: string,
  payload: UpdatePlaylistPayload,
  token: string
): Promise<Playlist> {
  return patch<Playlist>(`/playlists/${playlistId}`, payload, token);
}

/**
 * Xóa playlist (giữ videos)
 * DELETE /playlists/:id
 */
export async function deletePlaylist(
  playlistId: string,
  token: string
): Promise<{ success: boolean }> {
  return del<{ success: boolean }>(`/playlists/${playlistId}`, token);
}

/**
 * Thêm video vào playlist
 * POST /playlists/:id/videos
 */
export async function addVideoToPlaylist(
  playlistId: string,
  videoId: string,
  token: string
): Promise<Record<string, unknown>> {
  return post<Record<string, unknown>>(
    `/playlists/${playlistId}/videos`,
    { videoId },
    token
  );
}

/**
 * Gỡ video khỏi playlist
 * DELETE /playlists/:id/videos/:videoId
 */
export async function removeVideoFromPlaylist(
  playlistId: string,
  videoId: string,
  token: string
): Promise<Record<string, unknown>> {
  return del<Record<string, unknown>>(
    `/playlists/${playlistId}/videos/${videoId}`,
    token
  );
}
