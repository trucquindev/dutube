/**
 * Channels API endpoints
 */

import { get, post, patch, del, buildQueryString } from './client';
import type { Playlist } from './playlists';
import { putPublicImage, type PublicImageUpload } from './public-image';

export interface Channel {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description?: string | null;
  banner_url?: string | null;
  subscriber_count: number;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface ChannelsListResponse {
  items: Channel[];
  page: number;
  limit: number;
  total: number;
}

export interface ChannelVideo {
  id: string;
  channelId: string;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
  visibility: string;
  status: string;
  publishedAt: string | null;
  createdAt: string;
}

export interface ChannelVideosResponse { items: ChannelVideo[]; total: number; }

export interface CreateChannelPayload {
  name: string;
  slug: string;
  description?: string;
  bannerUrl?: string;
}

export interface UpdateChannelPayload {
  name?: string;
  slug?: string;
  description?: string | null;
  bannerUrl?: string | null;
}

export interface ChannelBannerUpload extends PublicImageUpload { bannerUrl: string; }

export const initChannelBanner = (channelId: string, mimeType: string, fileSize: number, token: string) => post<ChannelBannerUpload>(`/channels/${channelId}/banner/upload`, { mimeType, fileSize }, token);
export const completeChannelBanner = (channelId: string, key: string, mimeType: string, fileSize: number, token: string) => post<Channel>(`/channels/${channelId}/banner/complete`, { key, mimeType, fileSize }, token);
export const putChannelBanner = (upload: ChannelBannerUpload, file: File) => putPublicImage(upload, file, 'banner');

/**
 * Lấy danh sách channels công khai
 * GET /channels
 */
export async function getChannels(options?: {
  page?: number;
  limit?: number;
  search?: string;
}): Promise<ChannelsListResponse> {
  const qs = buildQueryString({
    page: options?.page || 1,
    limit: options?.limit || 20,
    search: options?.search,
  });

  return get<ChannelsListResponse>(`/channels${qs}`);
}

/**
 * Lấy danh sách channels của user hiện tại
 * GET /channels/my
 */
export async function getMyChannels(token: string): Promise<Channel[]> {
  return get<Channel[]>('/channels/my', token);
}

/**
 * Lấy channel theo slug
 * GET /channels/slug/:slug
 */
export async function getChannelBySlug(slug: string): Promise<Channel> {
  return get<Channel>(`/channels/slug/${slug}`);
}

/**
 * Lấy channel theo ID
 * GET /channels/:id
 */
export async function getChannel(channelId: string): Promise<Channel> {
  return get<Channel>(`/channels/${channelId}`);
}

/**
 * Lấy videos công khai trong channel
 * GET /channels/:id/videos
 */
export async function getChannelVideos(
  channelId: string,
  options?: {
    page?: number;
    limit?: number;
    search?: string;
  }
): Promise<ChannelVideosResponse> {
  const qs = buildQueryString({
    page: options?.page || 1,
    limit: options?.limit || 20,
    search: options?.search,
  });

  return get<ChannelVideosResponse>(`/channels/${channelId}/videos${qs}`);
}

/**
 * Lấy playlists công khai trong channel
 * GET /channels/:id/playlists
 */
export async function getChannelPlaylists(
  channelId: string,
  options?: {
    page?: number;
    limit?: number;
  }
): Promise<Playlist[]> {
  const qs = buildQueryString({
    page: options?.page || 1,
    limit: options?.limit || 20,
  });

  return get<Playlist[]>(`/channels/${channelId}/playlists${qs}`);
}

/**
 * Tạo channel mới
 * POST /channels
 */
export async function createChannel(
  payload: CreateChannelPayload,
  token: string
): Promise<Channel> {
  return post<Channel>(`/channels`, payload, token);
}

/**
 * Cập nhật channel
 * PATCH /channels/:id
 */
export async function updateChannel(
  channelId: string,
  payload: UpdateChannelPayload,
  token: string
): Promise<Channel> {
  return patch<Channel>(`/channels/${channelId}`, payload, token);
}

/**
 * Xóa channel
 * DELETE /channels/:id
 */
export async function deleteChannel(channelId: string, token: string): Promise<{ success: boolean }> {
  return del<{ success: boolean }>(`/channels/${channelId}`, token);
}

/**
 * Subscribe response type
 */
export interface SubscribeResponse {
  channelId: string;
  subscribed: boolean;
  subscriberCount: number;
}

/**
 * Đăng ký channel
 * POST /channels/:id/subscribe
 */
export async function subscribeToChannel(
  channelId: string,
  token: string
): Promise<SubscribeResponse> {
  return post<SubscribeResponse>(`/channels/${channelId}/subscribe`, {}, token);
}

/**
 * Hủy đăng ký channel
 * DELETE /channels/:id/subscribe
 */
export async function unsubscribeFromChannel(
  channelId: string,
  token: string
): Promise<SubscribeResponse> {
  return del<SubscribeResponse>(`/channels/${channelId}/subscribe`, token);
}
