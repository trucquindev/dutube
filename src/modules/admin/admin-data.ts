import type { AdminVideo } from '../../lib/api/admin';

export function adminLastPage(total: number, limit = 20) { return Math.max(1, Math.ceil(total / limit)); }
export function adminCanApprove(video: AdminVideo): boolean { return video.uploadStatus === 'completed' && video.processingStatus === 'ready' && Boolean(video.aiModeration); }
export function validateRejection(reason: string): string | null { return reason.trim().length < 1 || reason.trim().length > 1000 ? 'Rejection reason must be between 1 and 1,000 characters.' : null; }
