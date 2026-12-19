import type { Video } from '../../lib/api/videos';

export type ContentFilters = {
  search: string;
  status: '' | Video['status'];
  moderationStatus: '' | Video['moderation_status'];
  processingStatus: '' | Video['processing_status'];
};

export const emptyContentFilters: ContentFilters = { search: '', status: '', moderationStatus: '', processingStatus: '' };

export function contentState(video: Video): { label: string; color: string } {
  if (video.status === 'archived') return { label: 'Archived', color: 'muted' };
  if (video.moderation_status === 'rejected') return { label: 'Needs review', color: 'red' };
  if (video.processing_status === 'failed') return { label: 'Processing failed', color: 'red' };
  if (video.processing_status === 'processing') return { label: 'Processing', color: 'blue' };
  if (video.status === 'published') return { label: 'Published', color: 'green' };
  if (video.status === 'draft') return { label: 'Draft', color: 'muted' };
  return { label: 'Pending', color: 'muted' };
}

export function contentQuery(filters: ContentFilters, page: number, limit: number) {
  return {
    page, limit,
    ...(filters.search.trim() ? { search: filters.search.trim() } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.moderationStatus ? { moderationStatus: filters.moderationStatus } : {}),
    ...(filters.processingStatus ? { processingStatus: filters.processingStatus } : {}),
  };
}

export function contentLastPage(total: number, limit: number): number {
  return Math.max(1, Math.ceil(total / limit));
}
