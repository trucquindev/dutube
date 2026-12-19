'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQueries, useQuery } from '@tanstack/react-query';
import { Clock, History, Library, ListVideo, ThumbsUp } from 'lucide-react';
import { getChannel } from '@/lib/api';
import { getLikedVideos, getWatchHistory, getWatchLater } from '@/lib/api/interactions';
import { AuthModal } from '@/components/auth/auth-modal';
import { VideoCard } from '@/components/common/video-card';
import { formatDuration } from '@/lib/formatting';
import { historyVideo } from '@/modules/history/history-data';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { libraryPlaylists } from './library-data';

export function LibraryPage() {
  const { token } = useAuthToken();
  const [authOpen, setAuthOpen] = useState(false);
  const history = useQuery({ queryKey: ['library-history', token], queryFn: () => getWatchHistory(token!, 1, 6), enabled: Boolean(token), retry: false });
  const later = useQuery({ queryKey: ['library-later', token], queryFn: () => getWatchLater(token!, 1, 6), enabled: Boolean(token), retry: false });
  const liked = useQuery({ queryKey: ['library-liked', token], queryFn: () => getLikedVideos(token!, 1, 6), enabled: Boolean(token), retry: false });
  const playlists = useQuery({ queryKey: ['library-playlists', token], queryFn: () => libraryPlaylists(token!), enabled: Boolean(token), retry: false });
  const ids = [...new Set([...(history.data?.items ?? []), ...(later.data?.items ?? []), ...(liked.data?.items ?? [])].map(item => item.videoId))];
  const videos = useQueries({ queries: ids.map(id => ({ queryKey: ['library-video', id, token], queryFn: () => historyVideo(id, token!), staleTime: 60000, retry: false })) });
  const channelIds = [...new Set(videos.flatMap(video => video.data?.channel_id ? [video.data.channel_id] : []))];
  const channels = useQueries({ queries: channelIds.map(id => ({ queryKey: ['library-channel', id], queryFn: () => getChannel(id), staleTime: 300000, retry: false })) });

  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><Library className="mb-5 h-12 w-12 text-red-600" /><h1 className="text-2xl font-semibold">Library</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to see your history, saved videos and playlists.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;

  const section = (title: string, href: string, icon: React.ReactNode, items: { videoId: string }[], pending: boolean, error: Error | null, retry: () => void) => <section className="border-b pb-8"><div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-semibold">{icon}{title}</h2><Link href={href} className="text-sm text-blue-600 hover:underline">View all</Link></div>{pending ? <div className="h-36 animate-pulse rounded-xl bg-muted" /> : error ? <p role="alert" className="text-sm text-red-500">{error.message} <button onClick={retry} className="underline">Retry</button></p> : !items.length ? <p className="py-6 text-sm text-muted-foreground">No videos yet.</p> : <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{items.map(item => { const detail = videos[ids.indexOf(item.videoId)]; const video = detail?.data; const channel = channelIds.includes(video?.channel_id ?? '') ? channels[channelIds.indexOf(video!.channel_id)]?.data : undefined; return video ? <VideoCard key={item.videoId} videoId={video.id} title={video.title} thumbnail={video.thumbnail_url ?? undefined} channelId={video.channel_id} channelName={channel?.name ?? 'VideoMind'} createdAt={video.published_at ?? video.created_at} duration={video.duration_seconds ? formatDuration(video.duration_seconds) : undefined} /> : <div key={item.videoId} className="h-36 animate-pulse rounded-xl bg-muted" />; })}</div>}</section>;

  return <div className="mx-auto max-w-[1400px] space-y-8 px-4 pb-12 pt-6 sm:px-7"><h1 className="text-2xl font-semibold">Library</h1>
    {section('History', '/history', <History className="h-5 w-5" />, history.data?.items ?? [], history.isPending, history.error, () => void history.refetch())}
    {section('Watch later', '/watch-later', <Clock className="h-5 w-5" />, later.data?.items ?? [], later.isPending, later.error, () => void later.refetch())}
    <section className="border-b pb-8"><div className="mb-4 flex items-center justify-between"><h2 className="flex items-center gap-2 text-lg font-semibold"><ListVideo className="h-5 w-5" />Playlists</h2><Link href="/playlists" className="text-sm text-blue-600 hover:underline">View all</Link></div>{playlists.isPending ? <div className="h-24 animate-pulse rounded-xl bg-muted" /> : playlists.isError ? <p role="alert" className="text-sm text-red-500">{playlists.error.message} <button className="underline" onClick={() => void playlists.refetch()}>Retry</button></p> : !playlists.data.length ? <p className="py-6 text-sm text-muted-foreground">No playlists yet.</p> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{playlists.data.slice(0, 6).map(playlist => <Link key={playlist.id} href={`/playlists?playlistId=${playlist.id}&channelId=${playlist.channel_id}`} className="rounded-xl border p-4 hover:bg-muted/40"><p className="truncate text-sm font-semibold">{playlist.name}</p><p className="mt-1 text-xs capitalize text-muted-foreground">{playlist.visibility}</p></Link>)}</div>}</section>
    {section('Liked videos', '/liked-videos', <ThumbsUp className="h-5 w-5" />, liked.data?.items ?? [], liked.isPending, liked.error, () => void liked.refetch())}
  </div>;
}
