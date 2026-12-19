/**
 * Videos API endpoints
 */

import { get, post, patch, del, buildQueryString } from './client';

export interface Video {
  id: string;
  channel_id: string;
  playlist_id?: string | null;
  title: string;
  description: string;
  thumbnail_url?: string;
  duration_seconds?: number | null;
  resolution?: string;
  visibility: 'public' | 'unlisted' | 'private';
  status: 'draft' | 'published' | 'archived';
  moderation_status: 'pending' | 'approved' | 'rejected';
  processing_status: 'pending' | 'processing' | 'ready' | 'failed';
  published_at?: string;
  channel?: { id: string; name: string; avatar_url?: string | null };
  view_count?: number | string;
  created_at: string;
  updated_at: string;
}

export interface VideoPlayback {
  videoId: string;
  playbackUrl: string;
  playbackUrlExpiresAt: string;
}

export interface PublicVideoQuery {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  channelId?: string;
  sortBy?: 'publishedAt' | 'createdAt' | 'title';
  sortOrder?: 'ASC' | 'DESC';
}

export interface MyVideoQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  moderationStatus?: string;
  processingStatus?: string;
}

export interface VideosListResponse {
  items: Video[];
  page: number;
  limit: number;
  total: number;
}

export interface CreateVideoPayload {
  channelId: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  visibility?: 'public' | 'private';
  playlistId?: string | null;
}

export interface UpdateVideoPayload {
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  visibility?: 'public' | 'unlisted' | 'private';
  status?: 'draft' | 'published' | 'archived';
}

export interface ProcessingStatusResponse {
  status: string;
  moderation_status: string;
  processing_status: string;
}

/**
 * Lấy danh sách video công khai
 * GET /videos
 */
export async function getVideos(query?: PublicVideoQuery): Promise<VideosListResponse> {
  const qs = buildQueryString({
    page: query?.page || 1,
    limit: query?.limit || 20,
    search: query?.search,
    categoryId: query?.categoryId,
    channelId: query?.channelId,
    sortBy: query?.sortBy || 'publishedAt',
    sortOrder: query?.sortOrder || 'DESC',
  });

  return get<VideosListResponse>(`/videos${qs}`);
}

/**
 * Tìm kiếm video theo title
 * GET /videos/search
 */
export async function searchVideos(search: string, query?: PublicVideoQuery): Promise<VideosListResponse> {
  const qs = buildQueryString({
    page: query?.page || 1,
    limit: query?.limit || 20,
    search,
    categoryId: query?.categoryId,
    channelId: query?.channelId,
    sortBy: query?.sortBy,
    sortOrder: query?.sortOrder,
  });

  return get<VideosListResponse>(`/videos/search${qs}`);
}

/**
 * Lấy video trending
 * GET /videos/trending
 */
export async function getTrendingVideos(query?: PublicVideoQuery): Promise<VideosListResponse> {
  const qs = buildQueryString({
    page: query?.page || 1,
    limit: query?.limit || 20,
    categoryId: query?.categoryId,
  });

  return get<VideosListResponse>(`/videos/trending${qs}`);
}

/**
 * Lấy chi tiết video công khai
 * GET /videos/:id
 */
export async function getVideo(videoId: string): Promise<Video> {
  return get<Video>(`/videos/${videoId}`);
}

export async function getVideoCounters(videoId: string): Promise<{ videoId: string; viewCount: string; likeCount: string; dislikeCount: string; commentCount: string }> {
  return get(`/interactions/videos/${videoId}/counters`);
}

/**
 * Lấy URL xem tạm thời cho video công khai
 * GET /videos/:id/playback
 */
export async function getVideoPlayback(videoId: string): Promise<VideoPlayback> {
  return get<VideoPlayback>(`/videos/${videoId}/playback`);
}

/**
 * Lấy video liên quan
 * GET /videos/:id/related
 */
export async function getRelatedVideos(videoId: string, query?: PublicVideoQuery): Promise<VideosListResponse> {
  const qs = buildQueryString({
    page: query?.page || 1,
    limit: query?.limit || 20,
  });

  return get<VideosListResponse>(`/videos/${videoId}/related${qs}`);
}

/**
 * Lấy danh sách video của chính mình
 * GET /videos/my
 */
export async function getMyVideos(token: string, query?: MyVideoQuery): Promise<VideosListResponse> {
  const qs = buildQueryString({
    page: query?.page || 1,
    limit: query?.limit || 20,
    search: query?.search,
    status: query?.status,
    moderationStatus: query?.moderationStatus,
    processingStatus: query?.processingStatus,
  });

  return get<VideosListResponse>(`/videos/my${qs}`, token);
}

/**
 * Lấy chi tiết video của chính mình (có thể chưa public)
 * GET /videos/my/:id
 */
export async function getMyVideo(videoId: string, token: string): Promise<Video> {
  return get<Video>(`/videos/my/${videoId}`, token);
}

/**
 * Lấy status processing video
 * GET /videos/:id/processing-status
 */
export async function getVideoProcessingStatus(
  videoId: string,
  token: string
): Promise<ProcessingStatusResponse> {
  return get<ProcessingStatusResponse>(`/videos/${videoId}/processing-status`, token);
}

/**
 * Tạo video mới (draft)
 * POST /videos
 */
export async function createVideo(
  payload: CreateVideoPayload,
  token: string
): Promise<Video> {
  return post<Video>(`/videos`, payload, token);
}

/**
 * Cập nhật video
 * PATCH /videos/:id
 */
export async function updateVideo(
  videoId: string,
  payload: UpdateVideoPayload,
  token: string
): Promise<Video> {
  return patch<Video>(`/videos/${videoId}`, payload, token);
}

/**
 * Xóa video (soft delete)
 * DELETE /videos/:id
 */
export async function deleteVideo(videoId: string, token: string): Promise<{ success: boolean }> {
  return del<{ success: boolean }>(`/videos/${videoId}`, token);
}

/**
 * Gắn categories với video
 * POST /videos/:id/categories
 */
export async function setVideoCategories(
  videoId: string,
  categoryIds: string[],
  token: string
): Promise<Record<string, unknown>> {
  return post<Record<string, unknown>>(`/videos/${videoId}/categories`, { categoryIds }, token);
}

/**
 * Gỡ category khỏi video
 * DELETE /videos/:id/categories/:categoryId
 */
export async function removeVideoCategory(
  videoId: string,
  categoryId: string,
  token: string
): Promise<Record<string, unknown>> {
  return del<Record<string, unknown>>(`/videos/${videoId}/categories/${categoryId}`, token);
}
