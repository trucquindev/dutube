'use client';

import React, { useRef, useState, useEffect, forwardRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';

interface VideoPlayerProps {
  playbackUrl?: string;
  duration?: number;
  initialTime?: number;
  isLoading?: boolean;
  hasError?: boolean;
  onRetry?: () => void;
  onTimeUpdate?: (time: number) => void;
}

export const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>(
  (
    {
      playbackUrl,
      duration = 0,
      initialTime = 0,
      isLoading = false,
      hasError = false,
      onRetry,
      onTimeUpdate,
    },
    forwardedRef
  ) => {
    const internalRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Helper to get video element
    const getVideoElement = () => {
      return forwardedRef && typeof forwardedRef === 'object' ? forwardedRef.current : internalRef.current;
    };

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [showControls, setShowControls] = useState(true);
    const [mediaError, setMediaError] = useState(false);
    const [videoDuration, setVideoDuration] = useState(0);
    const appliedInitialTime = useRef(false);

    useEffect(() => {
      setMediaError(false);
      setCurrentTime(0);
      appliedInitialTime.current = false;
      const el = forwardedRef && typeof forwardedRef === 'object' ? forwardedRef.current : internalRef.current;
      if (el && el.readyState >= 1 && el.duration > 0 && initialTime > 0) {
        const position = Math.min(initialTime, el.duration);
        el.currentTime = position;
        setCurrentTime(position);
        appliedInitialTime.current = true;
      }
    }, [playbackUrl, initialTime, forwardedRef]);

    useEffect(() => {
      if (duration > 0) {
        setVideoDuration(duration);
      }
    }, [duration]);

    const formatTime = (seconds: number) => {
      if (!seconds || isNaN(seconds)) return '0:00';
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    const handlePlayPause = () => {
      const el = getVideoElement();
      if (!el) return;
      if (isPlaying) {
        el.pause();
      } else {
        void el.play().catch(() => setMediaError(true));
      }
      setIsPlaying(!isPlaying);
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const vol = parseFloat(e.target.value);
      setVolume(vol);
      const el = getVideoElement();
      if (el) {
        el.volume = vol;
      }
      if (vol > 0) {
        setIsMuted(false);
      }
    };

    const handleMute = () => {
      const el = getVideoElement();
      if (!el) return;
      if (isMuted) {
        el.volume = volume;
        setIsMuted(false);
      } else {
        el.volume = 0;
        setIsMuted(true);
      }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
      const time = parseFloat(e.target.value);
      const el = getVideoElement();
      if (el) {
        el.currentTime = time;
      }
      setCurrentTime(time);
    };

    const handlePlaybackRateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const rate = parseFloat(e.target.value);
      const el = getVideoElement();
      if (el) {
        el.playbackRate = rate;
      }
      setPlaybackRate(rate);
    };

    const handleFullscreen = () => {
      if (!containerRef.current) return;

      if (!isFullscreen) {
        if (containerRef.current.requestFullscreen) {
          containerRef.current.requestFullscreen();
        }
        setIsFullscreen(true);
      } else {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        }
        setIsFullscreen(false);
      }
    };

    const handleLoadedMetadata = () => {
      const el = getVideoElement();
      if (el && el.duration) {
        setVideoDuration(el.duration);
        if (initialTime > 0 && !appliedInitialTime.current) {
          const position = Math.min(initialTime, el.duration);
          el.currentTime = position;
          setCurrentTime(position);
          appliedInitialTime.current = true;
        }
      }
    };

    const handleTimeUpdate = () => {
      const el = getVideoElement();
      if (el) {
        setCurrentTime(el.currentTime);
        onTimeUpdate?.(el.currentTime);
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = () => setMediaError(true);

    const handleMouseMove = () => {
      setShowControls(true);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (isPlaying) {
        controlsTimeoutRef.current = setTimeout(() => {
          setShowControls(false);
        }, 3000);
      }
    };

    if (isLoading) {
      return (
        <div className="w-full aspect-video bg-gray-300 dark:bg-gray-700 rounded-lg flex items-center justify-center">
          <div className="animate-spin">
            <Play className="w-12 h-12 text-gray-500" />
          </div>
        </div>
      );
    }

    if (hasError || mediaError) {
      return (
        <div className="w-full aspect-video bg-gray-300 dark:bg-gray-700 rounded-lg flex flex-col items-center justify-center gap-4">
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-300 mb-2">Video đang xử lý...</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Vui lòng quay lại sau</p>
          </div>
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Tải lại
            </button>
          )}
        </div>
      );
    }

    return (
      <div
        ref={containerRef}
        className="relative w-full aspect-video bg-black rounded-lg overflow-hidden group"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => !isPlaying && setShowControls(true)}
      >
        {/* Video element */}
        {playbackUrl ? (
          <video
            ref={forwardedRef && typeof forwardedRef === 'object' ? forwardedRef : internalRef}
            src={playbackUrl}
            className="w-full h-full"
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            onPlay={handlePlay}
            onPause={handlePause}
            onError={handleError}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-800 text-white">
            <p>Video không khả dụng</p>
          </div>
        )}

        {/* Controls */}
        {showControls && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4 transition-opacity">
            {/* Progress bar */}
            <div className="mb-3">
              <input
                type="range"
                min="0"
                max={videoDuration || 100}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-1 bg-gray-600 rounded cursor-pointer accent-red-500"
              />
              <div className="flex justify-between text-xs text-gray-300 mt-1">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(videoDuration)}</span>
              </div>
            </div>

            {/* Control buttons */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {/* Play/Pause */}
                <button
                  onClick={handlePlayPause}
                  className="p-2 rounded hover:bg-white/20 text-white transition-colors"
                  title={isPlaying ? 'Tạm dừng' : 'Phát'}
                >
                  {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button>

                {/* Volume */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleMute}
                    className="p-2 rounded hover:bg-white/20 text-white transition-colors"
                    title={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                  >
                    {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={volume}
                    onChange={handleVolumeChange}
                    className="w-20 h-1 bg-gray-600 rounded cursor-pointer accent-red-500"
                  />
                </div>

                {/* Playback speed */}
                <select
                  value={playbackRate}
                  onChange={handlePlaybackRateChange}
                  className="px-2 py-1 rounded bg-white/20 text-white text-sm hover:bg-white/30 transition-colors cursor-pointer"
                >
                  <option value="0.5">0.5x</option>
                  <option value="1">1x</option>
                  <option value="1.25">1.25x</option>
                  <option value="1.5">1.5x</option>
                  <option value="2">2x</option>
                </select>
              </div>

              {/* Fullscreen */}
              <button
                onClick={handleFullscreen}
                className="p-2 rounded hover:bg-white/20 text-white transition-colors"
                title={isFullscreen ? 'Thoát toàn màn hình' : 'Toàn màn hình'}
              >
                <Maximize size={20} />
              </button>
            </div>
          </div>
        )}

        {/* Play button overlay */}
        {!isPlaying && (
          <button
            onClick={handlePlayPause}
            className="absolute inset-0 flex items-center justify-center hover:bg-black/40 transition-colors"
          >
            <Play className="w-20 h-20 fill-white text-white opacity-80" />
          </button>
        )}
      </div>
    );
  }
);

VideoPlayer.displayName = 'VideoPlayer';
