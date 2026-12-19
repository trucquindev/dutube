/* eslint-disable @next/next/no-img-element */
'use client';

import Link from 'next/link';
import { Play } from 'lucide-react';
import type { ChannelVideo } from '@/lib/api';
import { formatCompactNumber, formatDistanceToNow, formatDuration } from '@/lib/formatting';

export function ChannelVideos({ videos, views }: { videos: ChannelVideo[]; views: Record<string, string> }) {
  return <div className="grid grid-cols-1 gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{videos.map(video => <article key={video.id}><Link href={`/watch/${video.id}`} className="relative block aspect-video overflow-hidden rounded-xl bg-muted">{video.thumbnailUrl ? <img src={video.thumbnailUrl} alt={video.title} loading="lazy" className="h-full w-full object-cover transition-transform hover:scale-105" /> : <div className="flex h-full items-center justify-center"><Play className="h-10 w-10 text-muted-foreground" /></div>}{video.durationSeconds ? <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs font-semibold text-white">{formatDuration(video.durationSeconds)}</span> : null}</Link><Link href={`/watch/${video.id}`} className="mt-2 block line-clamp-2 text-sm font-semibold hover:underline">{video.title}</Link><p className="mt-1 text-xs text-muted-foreground">{views[video.id] !== undefined ? `${formatCompactNumber(Number(views[video.id]))} views · ` : ''}{formatDistanceToNow(video.publishedAt ?? video.createdAt)}</p></article>)}</div>;
}
