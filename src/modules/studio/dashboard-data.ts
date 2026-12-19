import type { Channel, Video } from '@/lib/api';
import type { Counters } from '@/lib/api/interactions';

export function dashboardChannel(channels: Channel[], selected: string | null): Channel | undefined {
  return channels.find(channel => channel.id === selected) ?? channels[0];
}

export function dashboardVideos(videos: Video[], channelId: string): Video[] {
  return videos.filter(video => video.channel_id === channelId).slice(0, 5);
}

export function dashboardPublicVideo(video: Video): boolean {
  return video.visibility === 'public' && video.status === 'published' && video.moderation_status === 'approved' && video.processing_status === 'ready';
}

export function dashboardMetrics(counters: Counters[]): { views: number; likes: number; comments: number } {
  return counters.reduce((total, item) => ({
    views: total.views + Number(item.viewCount),
    likes: total.likes + Number(item.likeCount),
    comments: total.comments + Number(item.commentCount),
  }), { views: 0, likes: 0, comments: 0 });
}
