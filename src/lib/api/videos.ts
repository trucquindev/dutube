/**
 * Videos API endpoints
 */

import { ApiError, get, post, patch, del, buildQueryString } from './client';

export interface Video {
  id: string;
  channel_id: string;
  playlist_id?: string | null;
  title: string;
  description: string;
  thumbnail_url?: string | null;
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
  thumbnailUrl?: string | null;
  visibility?: 'public' | 'private';
  playlistId?: string | null;
}

export interface UpdateVideoPayload {
  title?: string;
  description?: string;
  thumbnailUrl?: string | null;
  visibility?: 'public' | 'unlisted' | 'private';
  status?: 'draft' | 'published' | 'archived';
}

export interface ProcessingStatusResponse {
  status: Video['status'];
  moderation_status: Video['moderation_status'];
  processing_status: Video['processing_status'];
}

export interface ThumbnailUpload {
  key: string;
  url: string;
  thumbnailUrl: string;
  uploadUrl: string;
  expiresAt: string;
  method: 'PUT';
  headers: Record<string, string>;
}

export interface InitVideoUploadPayload { channelId: string; title: string; description?: string; visibility?: 'public' | 'private'; filename: string; mimeType: string; fileSize: number; thumbnail?: { mimeType: string; fileSize: number }; thumbnailUrl?: string; }
export interface VideoUpload { videoId: string; uploadUrl: string; storageKey: string; expiresAt: string; method: 'PUT'; headers: { 'Content-Type': string }; thumbnailUrl?: string; thumbnail?: { key: string; url: string; uploadUrl: string; expiresAt: string; method: 'PUT'; headers: { 'Content-Type': string } }; }
export interface CompleteVideoUpload { videoId: string; uploadStatus: string; status: string; processingStatus: string; moderationStatus: string; eventId: string; eventStatus: string; }

export const initVideoUpload = (payload: InitVideoUploadPayload, token: string) => post<VideoUpload>('/videos/upload/init', payload, token);
export const completeVideoUpload = (videoId: string, token: string) => post<CompleteVideoUpload>('/videos/upload/complete', { videoId }, token);

export function putVideoFile(upload: VideoUpload, file: File, progress?: (value: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(upload.method, upload.uploadUrl);
    xhr.withCredentials = false;
    for (const [name, value] of Object.entries(upload.headers)) xhr.setRequestHeader(name, value);
    xhr.upload.onprogress = event => { if (event.lengthComputable && event.total) progress?.(event.loaded / event.total); };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new ApiError(xhr.status, 'VIDEO_UPLOAD_FAILED', xhr.status === 403 ? 'R2 refused the video upload (403). Check CORS and object-write permissions on the private video bucket.' : `Video upload failed (${xhr.status}). Please try again.`));
    };
    xhr.onerror = () => reject(new ApiError(0, 'VIDEO_CORS_ERROR', 'Could not reach R2 from the browser. Check CORS and PUT permissions on the private video bucket.'));
    xhr.onabort = () => reject(new ApiError(0, 'VIDEO_UPLOAD_ABORTED', 'Video upload was interrupted.'));
    xhr.send(file);
  });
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

export async function getMyVideoPlayback(videoId: string, token: string): Promise<VideoPlayback> {
  return get<VideoPlayback>(`/videos/my/${videoId}/playback`, token);
}

export async function initVideoThumbnail(videoId: string, mimeType: string, fileSize: number, token: string): Promise<ThumbnailUpload> {
  return post<ThumbnailUpload>(`/videos/${videoId}/thumbnail/upload`, { mimeType, fileSize }, token);
}

export async function completeVideoThumbnail(videoId: string, key: string, mimeType: string, fileSize: number, token: string): Promise<Video> {
  return post<Video>(`/videos/${videoId}/thumbnail/complete`, { key, mimeType, fileSize }, token);
}

export async function putVideoThumbnail(upload: ThumbnailUpload, file: File): Promise<void> {
  let response: Response;
  try {
    response = await fetch(upload.uploadUrl, { method: upload.method, headers: upload.headers, body: file, credentials: 'omit' });
  } catch (error) {
    if (error instanceof TypeError) throw new ApiError(0, 'THUMBNAIL_CORS_ERROR', 'Could not reach R2 from the browser. Check that the R2 bucket CORS policy allows this frontend origin and PUT requests.');
    throw error;
  }
  if (!response.ok) throw new ApiError(response.status, 'THUMBNAIL_UPLOAD_FAILED', response.status === 403 ? 'R2 refused the thumbnail upload (403). Check the bucket CORS policy and R2 object-write permissions.' : `Thumbnail upload failed (${response.status}). Please try again.`);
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
