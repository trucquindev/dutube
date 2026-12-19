import { get, post, patch, del, buildQueryString } from './client';

export interface Counters { videoId: string; viewCount: string; likeCount: string; dislikeCount: string; commentCount: string; }
export interface VideoReaction { id: string; videoId: string; type: 'LIKE' | 'DISLIKE'; createdAt: string; updatedAt: string; }
export interface Comment { id: string; userId: string; videoId: string; parentId: string | null; content: string | null; status: 'VISIBLE' | 'HIDDEN' | 'DELETED'; likeCount: string; createdAt: string; updatedAt: string; user: { id: string; username: string; avatarUrl: string | null } | null; }
export interface CommentPage { items: Comment[]; page: number; limit: number; total: number; totalPages: number; }
export interface CommentReaction { id: string; commentId: string; type: 'LIKE'; createdAt: string; }
export interface WatchHistoryItem { id: string; videoId: string; watchDuration: number; progress: number; lastWatchAt: string; createdAt: string; updatedAt: string; }
export interface WatchHistoryPage { items: WatchHistoryItem[]; page: number; limit: number; total: number; totalPages: number; }
export interface WatchLaterItem { videoId: string; savedAt: string; }
export interface WatchLaterPage { items: WatchLaterItem[]; page: number; limit: number; total: number; totalPages: number; }
export interface LikedVideoItem { videoId: string; likedAt: string; }
export interface LikedVideosPage { items: LikedVideoItem[]; page: number; limit: number; total: number; totalPages: number; }

export const getCounters = (videoId: string) => get<Counters>(`/interactions/videos/${videoId}/counters`);
export const getVideoReaction = (videoId: string, token: string) => get<{videoId:string;reaction:VideoReaction|null}>(`/interactions/videos/${videoId}/reaction`, token);
export const setVideoReaction = (videoId: string, type: 'LIKE'|'DISLIKE', token: string) => post<VideoReaction>(`/interactions/videos/${videoId}/reaction`, { type }, token);
export const removeVideoReaction = (videoId: string, token: string) => del<{videoId:string;removed:boolean}>(`/interactions/videos/${videoId}/reaction`, token);
export const getComments = (videoId: string, page = 1, limit = 20, sortOrder = 'DESC') => get<CommentPage>(`/interactions/videos/${videoId}/comments${buildQueryString({ page, limit, sortOrder })}`);
export const createComment = (videoId: string, content: string, token: string, parentId?: string) => post<Comment>(`/interactions/videos/${videoId}/comments`, { content, ...(parentId ? { parentId } : {}) }, token);
export const getReplies = (commentId: string, page = 1, limit = 20) => get<CommentPage>(`/interactions/comments/${commentId}/replies${buildQueryString({ page, limit, sortOrder: 'ASC' })}`);
export const updateComment = (commentId: string, content: string, token: string) => patch<Comment>(`/interactions/comments/${commentId}`, { content }, token);
export const deleteComment = (commentId: string, token: string) => del<{id:string;status:'DELETED'}>(`/interactions/comments/${commentId}`, token);
export const getCommentReaction = (commentId: string, token: string) => get<{commentId:string;reaction:CommentReaction|null}>(`/interactions/comments/${commentId}/reaction`, token);
export const likeComment = (commentId: string, token: string) => post<CommentReaction>(`/interactions/comments/${commentId}/reaction`, undefined, token);
export const unlikeComment = (commentId: string, token: string) => del<{commentId:string;removed:boolean}>(`/interactions/comments/${commentId}/reaction`, token);
export const recordWatch = (videoId: string, watchDuration: number, progress: number, token: string, keepalive = false) => patch(`/interactions/videos/${videoId}/watch-progress`, { watchDuration, progress }, token, keepalive);
export const getWatchHistoryItem = (videoId: string, token: string) => get<WatchHistoryItem | null>(`/interactions/users/me/history/${videoId}`, token);
export const getWatchHistory = (token: string, page = 1, limit = 20) => get<WatchHistoryPage>(`/interactions/users/me/history${buildQueryString({ page, limit })}`, token);
export const removeWatchHistory = (videoId: string, token: string) => del<{videoId:string;removed:boolean}>(`/interactions/users/me/history/${videoId}`, token);
export const clearWatchHistory = (token: string) => del<{removed:number}>('/interactions/users/me/history', token);
export const getWatchLater = (token: string, page = 1, limit = 20) => get<WatchLaterPage>(`/interactions/users/me/watch-later${buildQueryString({ page, limit })}`, token);
export const getWatchLaterStatus = (videoId: string, token: string) => get<{videoId:string;saved:boolean}>(`/interactions/users/me/watch-later/${videoId}`, token);
export const addWatchLater = (videoId: string, token: string) => post<{videoId:string;saved:boolean}>(`/interactions/users/me/watch-later/${videoId}`, undefined, token);
export const removeWatchLater = (videoId: string, token: string) => del<{videoId:string;removed:boolean}>(`/interactions/users/me/watch-later/${videoId}`, token);
export const getLikedVideos = (token: string, page = 1, limit = 20) => get<LikedVideosPage>(`/interactions/users/me/liked-videos${buildQueryString({ page, limit })}`, token);
