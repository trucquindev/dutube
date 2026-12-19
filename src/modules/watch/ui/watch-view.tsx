'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useQueries } from '@tanstack/react-query';
import { useRelatedVideos, useVideo, useVideoPlayback } from '@/lib/api/hooks';
import { VideoPlayer, VideoInfo, AskAiButton, AiChatModal, RelatedVideos } from '@/modules/watch/components';
import { Comments } from '../components/comments';
import { useAuthToken } from '../components/watch-auth';
import { getChannel } from '@/lib/api/channels';
import { getCounters, recordWatch } from '@/lib/api/interactions';
import { VideoGridSkeleton } from '@/components/common/loading-skeleton';
import { ErrorState } from '@/components/common/error-state';

interface WatchViewProps {
  videoId: string;
}

export function WatchView({ videoId }: WatchViewProps) {
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const playerRef = useRef<HTMLVideoElement>(null);
  const { token } = useAuthToken();
  const lastSent = useRef(0);
  const hasSent = useRef(false);
  
  const { data: video, isLoading, error } = useVideo(videoId);
  const {
    data: playback,
    isLoading: isPlaybackLoading,
    isError: isPlaybackError,
    refetch: refetchPlayback,
  } = useVideoPlayback(videoId);
  const related = useRelatedVideos(videoId, { page: 1, limit: 12 });
  const relatedChannelIds = [...new Set((related.data?.items ?? []).map(video => video.channel_id).filter(Boolean))];
  const relatedChannels = useQueries({ queries: relatedChannelIds.map(id => ({ queryKey: ['watch-channel', id], queryFn: () => getChannel(id), staleTime: 300000, retry: false })) });
  const relatedCounters = useQueries({ queries: (related.data?.items ?? []).map(video => ({ queryKey: ['watch-related-count', video.id], queryFn: () => getCounters(video.id), staleTime: 60000, retry: false })) });

  useEffect(() => {
    if (!token) return;
    const player = playerRef.current;
    if (!player) return;
    const send = () => {
      if (!Number.isFinite(player.duration) || player.duration <= 0) return;
      if (hasSent.current && Math.abs(player.currentTime - lastSent.current) < 10 && !player.paused) return;
      hasSent.current = true;
      lastSent.current = player.currentTime;
      void recordWatch(videoId, Math.floor(player.currentTime), Math.min(1, Math.max(0, player.currentTime / player.duration)), token).catch(() => undefined);
    };
    player.addEventListener('timeupdate', send);
    player.addEventListener('pause', send);
    player.addEventListener('ended', send);
    return () => { player.removeEventListener('timeupdate', send); player.removeEventListener('pause', send); player.removeEventListener('ended', send); };
  }, [videoId, token, playback?.playbackUrl, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <VideoGridSkeleton count={1} />
        </div>
      </div>
    );
  }

  if (error || !video) {
    return <ErrorState />;
  }

  const handleSeek = (time: number) => {
    if (playerRef.current) {
      playerRef.current.currentTime = time;
      void playerRef.current.play().catch(() => undefined);
    }
  };

  const videoMetadata = {
    duration: video?.duration_seconds ?? 0,
    title: video?.title ?? '',
    description: video?.description ?? null,
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_360px] gap-6">
          {/* Main content */}
          <div className="min-w-0 space-y-6">
            {/* Video player */}
            <VideoPlayer
              ref={playerRef}
              playbackUrl={playback?.playbackUrl}
              duration={videoMetadata.duration}
              isLoading={isPlaybackLoading}
              hasError={isPlaybackError}
              onRetry={() => void refetchPlayback()}
              onTimeUpdate={() => undefined}
            />

            {/* Video info */}
            <VideoInfo video={video} />

            {/* Ask AI button - Full width below video */}
            <AskAiButton onClick={() => setIsChatModalOpen(true)} />
            <Comments videoId={videoId} />
          </div>

          {/* Sidebar - Related videos */}
          <div className="min-w-0">
            <div className="lg:sticky lg:top-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Video tiếp theo
              </h3>
              <RelatedVideos
                videos={(related.data?.items ?? []).map((item, index) => ({ id: item.id, title: item.title, thumbnail_url: item.thumbnail_url, duration: item.duration_seconds ?? undefined, channel: { id: item.channel_id, name: relatedChannels[relatedChannelIds.indexOf(item.channel_id)]?.data?.name ?? 'VideoMind' }, view_count: relatedCounters[index]?.data?.viewCount, created_at: item.published_at ?? item.created_at }))}
                isLoading={related.isLoading}
                error={related.isError ? 'Could not load related videos.' : null}
              />
            </div>
          </div>
        </div>
      </div>

      {/* AI Chat Modal */}
      <AiChatModal
        isOpen={isChatModalOpen}
        videoId={videoId}
        onClose={() => setIsChatModalOpen(false)}
        onSeek={handleSeek}
        token={token}
      />
    </div>
  );
}
