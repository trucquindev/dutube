'use client';

import React, { useState, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import type { Video } from '@/lib/api';
import { useChannel } from '@/lib/api/hooks';
import { subscribeToChannel, unsubscribeFromChannel } from '@/lib/api/channels';

interface VideoInfoProps {
  video: Video;
  onChannelClick?: (channelId: string) => void;
}

export function VideoInfo({ video, onChannelClick }: VideoInfoProps) {
  const router = useRouter();
  const [expanded, setExpanded] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoadingSubscribe, setIsLoadingSubscribe] = useState(false);
  const [user, setUser] = useState<{ id: string } | null>(null);

  const { data: channel } = useChannel(video.channel_id);

  // Check current user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (err) {
        console.error('Failed to parse user:', err);
      }
    }
  }, []);

  const handleChannelClick = () => {
    router.push(`/channel/${video.channel_id}`);
    onChannelClick?.(video.channel_id);
  };

  const handleSubscribe = async () => {
    if (!user) {
      // Not logged in - could show auth modal here
      return;
    }

    setIsLoadingSubscribe(true);
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      if (isSubscribed) {
        await unsubscribeFromChannel(video.channel_id, token);
        setIsSubscribed(false);
      } else {
        await subscribeToChannel(video.channel_id, token);
        setIsSubscribed(true);
      }
    } catch (err) {
      console.error('Subscribe error:', err);
    } finally {
      setIsLoadingSubscribe(false);
    }
  };

  // Check if user owns this channel (can't subscribe to own channel)
  const isOwnChannel = user?.id === channel?.owner_id;

  return (
    <div className="space-y-4">
      {/* Title */}
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {video.title}
      </h1>

      {/* Channel info and stats */}
      <div className="flex items-center justify-between">
        <div
          className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={handleChannelClick}
        >
          {/* Channel avatar - use first letter or banner */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-lg">
              {channel?.name?.[0]?.toUpperCase() || 'V'}
            </span>
          </div>

          <div className="flex-1">
            <p className="font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400">
              {channel?.name || 'Kênh Video'}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {channel?.subscriber_count?.toLocaleString('vi-VN') || '0'} người đăng ký
            </p>
          </div>
        </div>

        {/* Subscribe button */}
        {isOwnChannel ? (
          <button
            disabled
            className="px-6 py-2 bg-gray-300 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full font-semibold cursor-not-allowed opacity-50"
            title="Không thể đăng ký channel của chính bạn"
          >
            Kênh của bạn
          </button>
        ) : (
          <button
            onClick={handleSubscribe}
            disabled={isLoadingSubscribe || !user}
            className={`px-6 py-2 rounded-full font-semibold transition-colors ${
              isSubscribed
                ? 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-700'
                : 'bg-red-600 text-white hover:bg-red-700'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isLoadingSubscribe ? 'Đang xử lý...' : isSubscribed ? 'Đã đăng ký' : 'Đăng ký'}
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 py-4 border-t border-b border-gray-200 dark:border-gray-700">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              Lượt xem
            </span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              • {formatDistanceToNow(new Date(video.created_at), {
                locale: vi,
                addSuffix: true,
              })}
            </span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span className="text-2xl">👍</span>
            <span className="text-sm text-gray-900 dark:text-white">0</span>
          </button>

          <button className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span className="text-2xl">👎</span>
            <span className="text-sm text-gray-900 dark:text-white">0</span>
          </button>

          <button className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              🔗 Chia sẻ
            </span>
          </button>

          <button className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              ⋯ Lưu
            </span>
          </button>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <p
          className={`text-sm text-gray-700 dark:text-gray-300 ${
            !expanded ? 'line-clamp-3' : ''
          }`}
        >
          {video.description}
        </p>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
        >
          {expanded ? 'Ẩn bớt' : 'Xem thêm'}
        </button>
      </div>
    </div>
  );
}
