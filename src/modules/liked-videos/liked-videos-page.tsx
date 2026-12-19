/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Play, ThumbsUp } from 'lucide-react';
import { getChannel } from '@/lib/api';
import { getLikedVideos, removeVideoReaction } from '@/lib/api/interactions';
import { AuthModal } from '@/components/auth/auth-modal';
import { ErrorState } from '@/components/common/error-state';
import { formatDuration } from '@/lib/formatting';
import { historyVideo } from '@/modules/history/history-data';
import { useAuthToken } from '@/modules/watch/components/watch-auth';

export function LikedVideosPage() {
  const { token } = useAuthToken();
  const client = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');
  const list = useQuery({ queryKey: ['liked-videos', token, page], queryFn: () => getLikedVideos(token!, page, 20), enabled: Boolean(token), retry: false, staleTime: 0, refetchOnMount: 'always' });
  const items = list.data?.items ?? [];
  const videos = useQueries({ queries: items.map(item => ({ queryKey: ['liked-video', item.videoId, token], queryFn: () => historyVideo(item.videoId, token!), staleTime: 60000, retry: false })) });
  const channelIds = [...new Set(videos.flatMap(video => video.data?.channel_id ? [video.data.channel_id] : []))];
  const channels = useQueries({ queries: channelIds.map(id => ({ queryKey: ['liked-channel', id], queryFn: () => getChannel(id), staleTime: 300000, retry: false })) });
  const unlike = useMutation({ mutationFn: (videoId: string) => removeVideoReaction(videoId, token!), onSuccess: result => { client.setQueriesData({ queryKey: ['video-reaction', result.videoId] }, { videoId: result.videoId, reaction: null }); void client.invalidateQueries({ queryKey: ['liked-videos'] }); void client.invalidateQueries({ queryKey: ['watch-counters', result.videoId] }); setNotice('Removed from liked videos'); } });
  const lastPage = Math.max(1, list.data?.totalPages ?? 1);
  useEffect(() => { if (list.data && page > lastPage) setPage(lastPage); }, [list.data, page, lastPage]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 4000); return () => window.clearTimeout(timer); }, [notice]);

  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><ThumbsUp className="mb-5 h-12 w-12 text-red-600" /><h1 className="text-2xl font-semibold">Liked videos</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to see videos you have liked.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;

  return <div className="mx-auto max-w-[1100px] px-4 pb-12 pt-6 sm:px-7"><h1 className="text-2xl font-semibold">Liked videos</h1><p className="mt-1 text-sm text-muted-foreground">Videos you liked, newest first.</p>{notice && <p role="status" className="mt-4 text-sm text-green-600">{notice}</p>}{unlike.isError && <p role="alert" className="mt-4 text-sm text-red-500">{unlike.error.message}</p>}
    {list.isPending ? <div aria-label="Loading liked videos" className="mt-6 space-y-5">{[1, 2, 3].map(item => <div key={item} className="flex animate-pulse gap-4"><div className="aspect-video w-2/5 max-w-60 rounded-lg bg-muted" /><div className="h-5 w-1/2 rounded bg-muted" /></div>)}</div> : list.isError ? <ErrorState title="Could not load liked videos" description={list.error.message} action={{ label: 'Try again', onClick: () => void list.refetch() }} /> : !items.length ? <div className="py-20 text-center"><ThumbsUp className="mx-auto mb-4 h-12 w-12 text-muted-foreground" /><h2 className="text-lg font-semibold">No liked videos</h2><p className="mt-2 text-sm text-muted-foreground">Videos you like will appear here.</p><Link href="/" className="mt-4 inline-block text-sm text-blue-600 hover:underline">Explore videos</Link></div> : <div className="mt-6 space-y-5">{items.map((item, index) => { const detail = videos[index]; const video = detail?.data; const channel = channelIds.includes(video?.channel_id ?? '') ? channels[channelIds.indexOf(video!.channel_id)]?.data : undefined; return <article key={item.videoId} className="flex gap-3 sm:gap-4"><Link href={`/watch/${item.videoId}`} className="relative block aspect-video w-[42%] max-w-60 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-60">{video?.thumbnail_url ? <img src={video.thumbnail_url} alt={video.title} loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><Play className="h-8 w-8 text-muted-foreground" /></div>}{video?.duration_seconds ? <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 text-xs font-semibold text-white">{formatDuration(video.duration_seconds)}</span> : null}</Link><div className="min-w-0 flex-1">{detail?.isPending ? <div className="h-5 w-2/3 animate-pulse rounded bg-muted" /> : detail?.isError ? <p role="alert" className="text-sm text-red-500">Could not load video. <button onClick={() => void detail.refetch()} className="underline">Retry</button></p> : <Link href={`/watch/${item.videoId}`} className="line-clamp-2 text-sm font-semibold hover:underline sm:text-base">{video?.title ?? 'Video unavailable'}</Link>}{channel && <Link href={`/channel/${channel.id}`} className="mt-2 block text-xs text-muted-foreground hover:text-foreground">{channel.name}</Link>}<p className="mt-2 text-xs text-muted-foreground">Liked {new Date(item.likedAt).toLocaleDateString()}</p></div><button aria-label={`Unlike ${video?.title ?? 'video'}`} disabled={unlike.isPending} onClick={() => unlike.mutate(item.videoId)} className="self-start rounded-full p-2 text-blue-600 hover:bg-muted disabled:opacity-40"><ThumbsUp className="h-5 w-5" /></button></article>; })}<div className="flex items-center justify-center gap-4 pt-3 text-sm"><button disabled={page === 1} onClick={() => setPage(page - 1)} className="flex items-center gap-1 rounded-full border px-4 py-2 disabled:opacity-40"><ChevronLeft className="h-4 w-4" />Previous</button><span className="text-muted-foreground">Page {page} of {lastPage}</span><button disabled={page >= lastPage} onClick={() => setPage(page + 1)} className="flex items-center gap-1 rounded-full border px-4 py-2 disabled:opacity-40">Next<ChevronRight className="h-4 w-4" /></button></div></div>}
  </div>;
}
