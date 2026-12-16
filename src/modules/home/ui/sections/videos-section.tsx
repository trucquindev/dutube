'use client';

import React from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { trpc } from '@/trpc/client';
import { VideoGrid } from '@/components/common/video-grid';
import { VideoCard } from '@/components/common/video-card';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';

interface VideosSectionProps {
  categoryId?: string;
}

export function VideosSection({ categoryId }: VideosSectionProps) {
  return (
    <ErrorBoundary fallback={<ErrorState />}>
      <VideosSectionContent categoryId={categoryId} />
    </ErrorBoundary>
  );
}

function VideosSectionContent({ categoryId }: VideosSectionProps) {
  const [data] = trpc.videos.getMany.useSuspenseQuery({
    categoryId,
    limit: 20,
    offset: 0,
  });

  if (!data.videos || data.videos.length === 0) {
    return (
      <EmptyState 
        title="Không có video nào" 
        description="Hãy quay lại sau" 
      />
    );
  }

  return (
    <VideoGrid>
      {data.videos.map((video) => (
        <VideoCard
          key={video.id}
          videoId={video.id}
          title={video.title || 'Untitled'}
          thumbnail={undefined}
          channelName="Unknown Channel"
          channelAvatar={undefined}
          views={0}
          createdAt={video.createdAt}
        />
      ))}
    </VideoGrid>
  );
}

