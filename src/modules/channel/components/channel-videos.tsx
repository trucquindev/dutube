'use client';

import React from 'react';
import { VideoCard } from '@/components/common/video-card';
import { VideoGridSkeleton } from '@/components/common/loading-skeleton';
import { EmptyState } from '@/components/common/empty-state';

interface ChannelVideosProps {
  videos: Array<{
    id: string;
    channel_id: string;
    title: string;
    description?: string;
    thumbnail_url?: string;
    duration_seconds?: number;
    view_count: number;
    created_at: string;
    channel?: {
      name: string;
      avatar_url?: string;
    };
  }>;
  loading?: boolean;
  error?: string | null;
}

export function ChannelVideos({ videos, loading, error }: ChannelVideosProps) {
  if (loading) {
    return <VideoGridSkeleton count={8} />;
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 p-4">
        <p className="text-red-800 dark:text-red-200">Lỗi: {error}</p>
      </div>
    );
  }

  if (!videos || videos.length === 0) {
    return <EmptyState title="Chưa có video" description="Channel này chưa có video nào" />;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
      {videos.map((video) => (
        <VideoCard
          key={video.id}
          videoId={video.id}
          thumbnail={video.thumbnail_url}
          title={video.title}
          channelName={video.channel?.name || 'Unknown'}
          channelAvatar={video.channel?.avatar_url}
          views={video.view_count}
          createdAt={video.created_at}
        />
      ))}
    </div>
  );
}
