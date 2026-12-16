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
  const { data, isLoading, error } = useVideos(
    {
      categoryId,
      limit: 20,
      page: 1,
    },
    { queryKey: queryKeys.videos.list({ categoryId, limit: 20, page: 1 }), staleTime: 1000 * 60 * 1 }
  );

  if (isLoading) {
    return <VideoGridSkeleton />;
  }

  if (error || !data?.items) {
    return <ErrorState />;
  }

  if (data.items.length === 0) {
    return <EmptyState title="Không có video nào" description="Hãy quay lại sau" />;
  }

  return (
    <VideoGrid>
      {data.items.map((video) => (
        <VideoCard
          key={video.id}
          videoId={video.id}
          title={video.title || 'Untitled'}
          thumbnail={video.thumbnail_url || undefined}
          channelName="Unknown Channel"
          channelAvatar={undefined}
          views={0}
          createdAt={video.created_at}
        />
      ))}
    </VideoGrid>
  );
}

export function CategoriesSection({ categoryId }: { categoryId?: string }) {
  return (
    <ErrorBoundary fallback={<div>Lỗi tải danh mục</div>}>
      <CategoriesSectionContent categoryId={categoryId} />
    </ErrorBoundary>
  );
}

function CategoriesSectionContent({ categoryId }: { categoryId?: string }) {
  const router = useRouter();
  const { data, isLoading } = useCategories({
    queryKey: queryKeys.categories.list(),
    staleTime: 1000 * 60 * 5,
  });

  const categories = data?.items || [];
  const filterData = categories.map((cat) => ({
    label: cat.name,
    value: cat.id,
  }));

  const onSelect = (value: string | null) => {
    const url = new URL(window.location.href);
    if (value) {
      url.searchParams.set('categoryId', value);
    } else {
      url.searchParams.delete('categoryId');
    }
    router.push(url.toString());
  };

  return (
    <FilterCarousel
      isLoading={isLoading}
      onSelect={onSelect}
      value={categoryId}
      data={filterData}
    />
  );
}

