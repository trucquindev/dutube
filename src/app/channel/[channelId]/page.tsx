import React from 'react';
import { notFound } from 'next/navigation';
import { ChannelHeader } from '@/modules/channel/components/channel-header';
import { ChannelVideos } from '@/modules/channel/components/channel-videos';

async function getChannel(channelId: string) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';
    const res = await fetch(`${baseUrl}/channels/${channelId}`, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch channel: ${res.statusText}`);
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching channel:', error);
    return null;
  }
}

async function getChannelVideos(channelId: string, page = 1, limit = 12) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';
    const res = await fetch(
      `${baseUrl}/channels/${channelId}/videos?page=${page}&limit=${limit}`,
      {
        next: { revalidate: 300 },
      }
    );

    if (!res.ok) {
      throw new Error(`Failed to fetch channel videos: ${res.statusText}`);
    }

    return res.json();
  } catch (error) {
    console.error('Error fetching channel videos:', error);
    return { data: [], total: 0, page, limit };
  }
}

interface ChannelPageProps {
  params: Promise<{
    channelId: string;
  }>;
}

export default async function ChannelPage({ params }: ChannelPageProps) {
  const { channelId } = await params;

  const [channel, videosData] = await Promise.all([
    getChannel(channelId),
    getChannelVideos(channelId),
  ]);

  if (!channel) {
    notFound();
  }

  return (
    <div className="pt-6 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <ChannelHeader channel={channel} />

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-800 mb-8">
          <div className="flex gap-8">
            <button className="px-0 py-4 border-b-2 border-red-500 text-gray-900 dark:text-white font-medium">
              Video
            </button>
            <button className="px-0 py-4 text-gray-600 dark:text-gray-400 font-medium hover:text-gray-900 dark:hover:text-white transition-colors">
              Playlist
            </button>
          </div>
        </div>

        {/* Videos grid */}
        <ChannelVideos videos={videosData?.data || []} />
      </div>
    </div>
  );
}

export async function generateMetadata({ params }: ChannelPageProps) {
  const { channelId } = await params;
  const channel = await getChannel(channelId);

  if (!channel) {
    return {
      title: 'Channel không tìm thấy',
      description: 'Channel này không tồn tại',
    };
  }

  return {
    title: channel.name,
    description: channel.description || `Xem videos từ ${channel.name}`,
    openGraph: {
      title: channel.name,
      description: channel.description,
      images: channel.banner_url ? [{ url: channel.banner_url }] : [],
    },
  };
}
