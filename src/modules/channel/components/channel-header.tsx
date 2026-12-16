'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Bell, Share2, MoreVertical } from 'lucide-react';

interface ChannelHeaderProps {
  channel: {
    id: string;
    name: string;
    description?: string;
    banner_url?: string;
    subscriber_count: number;
  };
  isOwnChannel?: boolean;
  isSubscribed?: boolean;
  onSubscribe?: () => void;
  onSubscribeLoading?: boolean;
}

export function ChannelHeader({
  channel,
  isOwnChannel = false,
  isSubscribed = false,
  onSubscribe,
  onSubscribeLoading = false,
}: ChannelHeaderProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div className="mb-8">
      {/* Banner */}
      {channel.banner_url ? (
        <div className="relative w-full h-48 sm:h-60 bg-gray-300 dark:bg-gray-800 rounded-lg overflow-hidden mb-6">
          <Image
            src={channel.banner_url}
            alt={channel.name}
            fill
            className="object-cover"
            priority
          />
        </div>
      ) : (
        <div className="w-full h-48 sm:h-60 bg-gradient-to-r from-red-500 to-red-600 rounded-lg mb-6" />
      )}

      {/* Channel info */}
      <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
        <div className="flex-1">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {channel.name}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            {channel.subscriber_count.toLocaleString('vi-VN')} người đăng ký
          </p>
          {channel.description && (
            <p className="text-gray-700 dark:text-gray-300 max-w-2xl line-clamp-2">
              {channel.description}
            </p>
          )}
        </div>

        {/* Actions */}
        {!isOwnChannel && (
          <div className="flex gap-2 w-full sm:w-auto">
            <button
              onClick={onSubscribe}
              disabled={onSubscribeLoading}
              className={`flex-1 sm:flex-none px-6 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                isSubscribed
                  ? 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-700'
                  : 'bg-red-500 text-white hover:bg-red-600'
              }`}
            >
              <Bell size={18} />
              {isSubscribed ? 'Đã đăng ký' : 'Đăng ký'}
            </button>

            <button
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
              title="Chia sẻ channel"
            >
              <Share2 size={20} />
            </button>

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
              >
                <MoreVertical size={20} />
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-800 py-2 z-10">
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-white text-sm">
                    Báo cáo channel
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
