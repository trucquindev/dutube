'use client';

import React, { useState, useRef } from 'react';
import { useVideo, useVideoPlayback } from '@/lib/api/hooks';
import { VideoPlayer, VideoInfo, AskAiButton, AiChatModal, RelatedVideos } from '@/modules/watch/components';
import { VideoGridSkeleton } from '@/components/common/loading-skeleton';
import { ErrorState } from '@/components/common/error-state';

interface WatchViewProps {
  videoId: string;
}

export function WatchView({ videoId }: WatchViewProps) {
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const playerRef = useRef<HTMLVideoElement>(null);
  
  const { data: video, isLoading, error } = useVideo(videoId);
  const {
    data: playback,
    isLoading: isPlaybackLoading,
    isError: isPlaybackError,
    refetch: refetchPlayback,
  } = useVideoPlayback(videoId);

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
      playerRef.current.play();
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video player */}
            <VideoPlayer
              ref={playerRef}
              playbackUrl={playback?.playbackUrl}
              duration={videoMetadata.duration}
              isLoading={isPlaybackLoading}
              hasError={isPlaybackError}
              onRetry={() => void refetchPlayback()}
            />

            {/* Video info */}
            <VideoInfo video={video} />

            {/* Ask AI button - Full width below video */}
            <AskAiButton onClick={() => setIsChatModalOpen(true)} />
          </div>

          {/* Sidebar - Related videos */}
          <div className="lg:col-span-1">
            <div className="sticky top-20">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Video tiếp theo
              </h3>
              <RelatedVideos 
                videos={[]} 
                isLoading={false}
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
      />
    </div>
  );
}
