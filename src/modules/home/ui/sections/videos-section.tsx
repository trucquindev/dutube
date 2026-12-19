'use client';

import React from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { useCategories, useVideos, queryKeys } from '@/lib/api/hooks';
import { VideoGrid } from '@/components/common/video-grid';
import { VideoCard } from '@/components/common/video-card';
import { VideoGridSkeleton } from '@/components/common/loading-skeleton';
import { EmptyState } from '@/components/common/empty-state';
import { ErrorState } from '@/components/common/error-state';
import { FilterCarousel } from '@/components/filter-carousel';
import { useRouter } from 'next/navigation';
import { useQueries } from '@tanstack/react-query';
import { getChannel } from '@/lib/api/channels';
import { getVideoCounters } from '@/lib/api/videos';
import { formatDuration } from '@/lib/formatting';

interface VideosSectionProps {
  categoryId?: string;
  sort?: string;
}

export function VideosSection({ categoryId, sort }: VideosSectionProps) {
  return (
    <ErrorBoundary fallback={<ErrorState />}>
      <VideosSectionContent categoryId={categoryId} sort={sort} />
    </ErrorBoundary>
  );
}

function VideosSectionContent({ categoryId, sort }: VideosSectionProps) {
  const sortBy = sort === 'newest' ? 'createdAt' : 'publishedAt';
  const { data, isLoading, error, refetch } = useVideos(
    {
      categoryId,
      limit: 20,
      page: 1,
      sortBy,
      sortOrder: 'DESC',
    },
    { queryKey: queryKeys.videos.list({ categoryId, limit: 20, page: 1, sortBy, sortOrder: 'DESC' }), staleTime: 1000 * 60 * 1 }
  );
  const channelIds = [...new Set((data?.items ?? []).map(video => video.channel_id).filter(Boolean))];
  const channels = useQueries({ queries: channelIds.map(id => ({ queryKey: ['home-channel', id], queryFn: () => getChannel(id), staleTime: 300000, retry: false })) });
  const counters = useQueries({ queries: (data?.items ?? []).map(video => ({ queryKey: ['home-counters', video.id], queryFn: () => getVideoCounters(video.id), staleTime: 60000, retry: false })) });

  if (isLoading) {
    return <VideoGridSkeleton />;
  }

  if (error || !data?.items) {
    return <ErrorState title="Could not load videos" description="Check your connection and try again." action={{ label: 'Try again', onClick: () => void refetch() }} />;
  }

  if (data.items.length === 0) {
    return <EmptyState title="No videos found" description={categoryId ? 'Try another category or browse all videos.' : 'Check back later for new videos.'} />;
  }

  return (
    <VideoGrid>
      {data.items.map((video, index) => (
        <VideoCard
          key={video.id}
          videoId={video.id}
          title={video.title || 'Untitled'}
          thumbnail={video.thumbnail_url || undefined}
          channelId={video.channel_id}
          channelName={channels[channelIds.indexOf(video.channel_id)]?.data?.name ?? 'VideoMind'}
          channelAvatar={undefined}
          views={counters[index]?.data?.viewCount}
          createdAt={video.published_at ?? video.created_at}
          duration={video.duration_seconds ? formatDuration(video.duration_seconds) : undefined}
        />
      ))}
    </VideoGrid>
  );
}

export function CategoriesSection({ categoryId, sort }: { categoryId?: string; sort?: string }) {
  return (
    <ErrorBoundary fallback={<div>Lỗi tải danh mục</div>}>
      <CategoriesSectionContent categoryId={categoryId} sort={sort} />
    </ErrorBoundary>
  );
}

function CategoriesSectionContent({ categoryId, sort }: { categoryId?: string; sort?: string }) {
  const router = useRouter();
  const { data, isLoading } = useCategories({
    queryKey: queryKeys.categories.list(),
    staleTime: 1000 * 60 * 5,
  });

  const categories = data?.items || [];
  const filterData = [{ label: 'Newest', value: 'newest' }, ...categories.map((cat) => ({
    label: cat.name,
    value: cat.id,
  }))];

  const onSelect = (value: string | null) => {
    const url = new URL(window.location.href);
    if (value === 'newest') {
      url.searchParams.delete('categoryId');
      url.searchParams.set('sort', 'newest');
    } else if (value) {
      url.searchParams.delete('sort');
      url.searchParams.set('categoryId', value);
    } else {
      url.searchParams.delete('categoryId');
      url.searchParams.delete('sort');
    }
    router.push(url.toString());
  };

  return (
    <FilterCarousel
      isLoading={isLoading}
      onSelect={onSelect}
      value={sort === 'newest' ? 'newest' : categoryId}
      data={filterData}
    />
  );
}

