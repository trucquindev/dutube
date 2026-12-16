'use client';

import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import type { Video } from '@/lib/api';

interface VideoInfoProps {
  video: Video;
  onChannelClick?: (channelId: string) => void;
}

export function VideoInfo({ video, onChannelClick }: VideoInfoProps) {
  return (
    <div className="space-y-4">
      {/* Title */}
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        {video.title}
      </h1>

      {/* Channel info and stats */}
      <div className="flex items-center justify-between">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => onChannelClick?.(video.channel_id)}
        >
          {/* Channel avatar placeholder */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">V</span>
          </div>

          <div className="flex-1 hover:text-blue-600 transition-colors">
            <p className="font-semibold text-gray-900 dark:text-white">
              Kênh Video
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              1M subscribers
            </p>
          </div>
        </div>

        {/* Subscribe button */}
        <button className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full font-semibold transition-colors">
          Đăng ký
        </button>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 py-4 border-t border-b border-gray-200 dark:border-gray-700">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              1M lượt xem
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
        <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-3">
          {video.description}
        </p>
        <button className="text-sm font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300">
          Xem thêm
        </button>
      </div>
    </div>
  );
}
