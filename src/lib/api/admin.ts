import { get, patch, buildQueryString } from './client';

export interface AdminVideo {
  id: string; channelId: string; ownerId: string; title: string; description: string | null; thumbnailUrl?: string | null; durationSeconds?: number | null;
  visibility: 'public' | 'unlisted' | 'private'; status: 'draft' | 'published' | 'archived'; processingStatus: 'pending' | 'processing' | 'ready' | 'failed'; moderationStatus: 'pending' | 'approved' | 'rejected'; uploadStatus: string; videoVersion: number;
  adminReview: { by: string | null; at: string | null; reason: string | null } | null; publishedAt: string | null; createdAt: string; updatedAt: string;
  aiModeration?: { result?: string; reason?: string; confidence?: number; riskLevel?: string; modelName?: string; createdAt?: string; sourceVideoVersion?: number; [key: string]: unknown } | null;
}
export interface AdminVideoPage { items: AdminVideo[]; page: number; limit: number; total: number; }
export interface AdminVideoQuery { page?: number; limit?: number; search?: string; status?: string; moderationStatus?: string; processingStatus?: string; }

export const getAdminVideos = (token: string, query: AdminVideoQuery = {}, pending = false) => get<AdminVideoPage>(`/admin/videos${pending ? '/pending' : ''}${buildQueryString({ page: query.page ?? 1, limit: query.limit ?? 20, search: query.search, status: query.status, moderationStatus: query.moderationStatus, processingStatus: query.processingStatus })}`, token);
export const getAdminVideo = (id: string, token: string) => get<AdminVideo>(`/admin/videos/${id}`, token);
export const approveAdminVideo = (id: string, token: string) => patch<AdminVideo>(`/admin/videos/${id}/approve`, undefined, token);
export const rejectAdminVideo = (id: string, reason: string, token: string) => patch<AdminVideo>(`/admin/videos/${id}/reject`, { reason }, token);
export const setAdminVideoVisibility = (id: string, visibility: AdminVideo['visibility'], token: string) => patch<AdminVideo>(`/admin/videos/${id}/visibility`, { visibility }, token);
