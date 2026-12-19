'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Play, MoreVertical } from 'lucide-react';

export interface RelatedVideo {
  id: string;
  title: string;
  thumbnail_url?: string | null;
  duration?: number;
  channel: {
    id: string;
    name: string;
    avatar_url?: string;
  };
  view_count?: number | string;
  created_at: string;
}

interface RelatedVideosProps {
  videos: RelatedVideo[];
  isLoading?: boolean;
  error?: string | null;
}

function RelatedVideoSkeleton() {
  return (
    <div className="flex gap-3">
      <div className="relative w-40 h-24 bg-gray-200 dark:bg-gray-800 rounded-lg flex-shrink-0 animate-pulse" />
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4 animate-pulse" />
        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/2 animate-pulse" />
        <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-2/3 animate-pulse" />
      </div>
    </div>
  );
}

function formatViews(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
}

function formatDuration(seconds?: number): string {
  if (!seconds) return '';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

export function RelatedVideos({
  videos,
  isLoading = false,
  error = null,
}: RelatedVideosProps) {
  if (error) {
    return (
      <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 text-red-700 dark:text-red-400 text-sm">
        <p className="font-medium">Lỗi tải video liên quan</p>
        <p className="text-xs mt-1">{error}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <RelatedVideoSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (videos.length === 0) {
    return (
      <div className="rounded-lg bg-gray-100 dark:bg-gray-800 p-8 text-center text-gray-600 dark:text-gray-400">
        <p className="text-sm">Không có video liên quan</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {videos.map((video) => (
        <Link
          key={video.id}
          href={`/watch/${video.id}`}
          className="flex gap-3 group cursor-pointer hover:opacity-80 transition-opacity"
        >
          {/* Thumbnail */}
          <div className="relative w-40 h-24 bg-gray-200 dark:bg-gray-800 rounded-lg flex-shrink-0 overflow-hidden">
            {video.thumbnail_url ? (
              <Image
                src={video.thumbnail_url}
                alt={video.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-300 dark:bg-gray-700">
                <Play size={24} className="text-gray-500 dark:text-gray-400" />
              </div>
            )}

            {/* Duration badge */}
            {video.duration && (
              <div className="absolute bottom-1 right-1 bg-black/70 text-white text-xs font-medium px-2 py-1 rounded">
                {formatDuration(video.duration)}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            {/* Title */}
            <h3 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 group-hover:text-red-500 dark:group-hover:text-red-400 transition-colors">
              {video.title}
            </h3>

            {/* Channel */}
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
              {video.channel.name}
            </p>

            {/* Stats */}
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              {video.view_count !== undefined ? `${formatViews(Number(video.view_count))} lượt xem • ` : ''}{formatDistanceToNow(new Date(video.created_at), {
                locale: vi,
                addSuffix: false,
              })} trước
            </p>
          </div>

          {/* Menu button */}
          <button
            className="flex-shrink-0 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              // TODO: Implement menu actions
            }}
          >
            <MoreVertical size={18} />
          </button>
        </Link>
      ))}
    </div>
  );
}
