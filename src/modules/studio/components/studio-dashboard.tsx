'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, BarChart3, ChevronDown, Eye, Film, MessageSquare, Plus, ThumbsUp, Upload, Users, Video as VideoIcon } from 'lucide-react';
import { AuthModal } from '@/components/auth/auth-modal';
import { createChannel, getMyChannels, getMyVideos, type Video } from '@/lib/api';
import { getCounters } from '@/lib/api/interactions';
import { formatCompactNumber, formatDistanceToNow, formatDuration } from '@/lib/formatting';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { dashboardChannel, dashboardMetrics, dashboardPublicVideo, dashboardVideos } from '../dashboard-data';

const card = 'rounded-xl border bg-card p-5';

function videoState(video: Video) {
  if (video.status === 'archived') return 'Archived';
  if (video.moderation_status === 'rejected') return 'Needs review';
  if (video.processing_status === 'failed') return 'Processing failed';
  if (video.processing_status === 'processing') return 'Processing';
  if (video.status === 'published') return 'Published';
  if (video.status === 'draft') return 'Draft';
  return 'Pending';
}

function Thumbnail({ video }: { video: Video }) {
  return <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
    {video.thumbnail_url ? <Image src={video.thumbnail_url} alt={video.title} fill sizes="(max-width: 640px) 90vw, 320px" className="object-cover" /> : <div className="flex h-full items-center justify-center"><VideoIcon className="h-10 w-10 text-muted-foreground" /></div>}
    {video.duration_seconds ? <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1 text-xs text-white">{formatDuration(video.duration_seconds)}</span> : null}
  </div>;
}

function DashboardSkeleton() {
  return <div aria-label="Loading dashboard" className="space-y-5"><div className="h-8 w-52 animate-pulse rounded bg-muted" /><div className="grid gap-4 md:grid-cols-3">{[1, 2, 3].map(item => <div key={item} className="h-28 animate-pulse rounded-xl bg-muted" />)}</div><div className="h-64 animate-pulse rounded-xl bg-muted" /></div>;
}

export function ChannelForm({ token }: { token: string }) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const create = useMutation({ mutationFn: () => createChannel({ name, slug }, token), onSuccess: () => { setOpen(false); void queryClient.invalidateQueries({ queryKey: ['studio-channels'] }); } });
  if (!open) return <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"><Plus className="h-4 w-4" />Create channel</button>;
  return <form onSubmit={event => { event.preventDefault(); create.mutate(); }} className="mx-auto mt-4 max-w-sm space-y-3 text-left">
    <label className="block text-sm">Channel name<input value={name} required minLength={2} maxLength={120} onChange={event => setName(event.target.value)} className="mt-1 w-full rounded-lg border bg-background px-3 py-2" /></label>
    <label className="block text-sm">Channel slug<input value={slug} required minLength={2} maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*" onChange={event => setSlug(event.target.value)} className="mt-1 w-full rounded-lg border bg-background px-3 py-2" placeholder="my-channel" /></label>
    {create.isError && <p role="alert" className="text-sm text-red-500">{create.error.message}</p>}
    <div className="flex justify-center gap-3"><button type="button" onClick={() => setOpen(false)} className="rounded-full px-4 py-2 text-sm hover:bg-muted">Cancel</button><button disabled={create.isPending} className="rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{create.isPending ? 'Creating…' : 'Create channel'}</button></div>
  </form>;
}

export function StudioDashboard() {
  const { token } = useAuthToken();
  const [authOpen, setAuthOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const channels = useQuery({ queryKey: ['studio-channels', token], queryFn: () => getMyChannels(token!), enabled: Boolean(token), retry: false });
  const videos = useQuery({ queryKey: ['studio-videos', token], queryFn: () => getMyVideos(token!, { limit: 100 }), enabled: Boolean(token), retry: false });
  const channel = dashboardChannel(channels.data ?? [], selected);
  const recent = channel ? dashboardVideos(videos.data?.items ?? [], channel.id) : [];
  const publicVideos = recent.filter(dashboardPublicVideo);
  const counters = useQuery({ queryKey: ['studio-counters', publicVideos.map(video => video.id)], queryFn: async () => Promise.allSettled(publicVideos.map(video => getCounters(video.id))), enabled: publicVideos.length > 0, retry: false });
  const loadedCounters = counters.data?.flatMap(result => result.status === 'fulfilled' ? [result.value] : []) ?? [];
  const metrics = dashboardMetrics(loadedCounters);
  const counterFailed = counters.data?.some(result => result.status === 'rejected');
  const counterLoading = publicVideos.length > 0 && counters.isPending;

  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted"><BarChart3 className="h-9 w-9 text-red-600" /></div><h1 className="text-2xl font-semibold">Welcome to Studio</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to manage your channel and see how your videos are doing.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;

  return <div className="mx-auto max-w-[1400px] px-4 py-7 sm:px-7 lg:px-9">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold">Channel dashboard</h1><p className="mt-1 text-sm text-muted-foreground">Manage your channel and keep up with your latest videos.</p></div>{channels.data && channels.data.length > 1 && <label className="relative"><span className="sr-only">Select channel</span><select value={channel?.id ?? ''} onChange={event => setSelected(event.target.value)} className="appearance-none rounded-full border bg-background py-2 pl-4 pr-9 text-sm">{channels.data.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-2.5 h-4 w-4" /></label>}</div>
    {channels.isPending || videos.isPending ? <DashboardSkeleton /> : <>
      {channels.isError && <div role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">Could not load your channels: {channels.error.message} <button className="ml-2 underline" onClick={() => void channels.refetch()}>Retry</button></div>}
      {videos.isError && <div role="alert" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">Could not load your videos: {videos.error.message} <button className="ml-2 underline" onClick={() => void videos.refetch()}>Retry</button></div>}
      {!channels.isError && !channel ? <div className={`${card} flex min-h-72 flex-col items-center justify-center text-center`}><Film className="mb-4 h-12 w-12 text-muted-foreground" /><h2 className="text-xl font-semibold">Create your channel</h2><p className="mb-5 mt-2 max-w-sm text-sm text-muted-foreground">Create a channel to start uploading and managing your videos.</p><ChannelForm token={token} /></div> : channel && <>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className={card}><div className="flex items-center gap-2 text-sm text-muted-foreground"><Users className="h-4 w-4" />Subscribers</div><p className="mt-3 text-2xl font-semibold">{formatCompactNumber(channel.subscriber_count)}</p><p className="mt-1 text-xs text-muted-foreground">Current total</p></div>
          <div className={card}><div className="flex items-center gap-2 text-sm text-muted-foreground"><Eye className="h-4 w-4" />Views</div><p className="mt-3 text-2xl font-semibold">{counterLoading ? '…' : counterFailed ? '—' : formatCompactNumber(metrics.views)}</p><p className="mt-1 text-xs text-muted-foreground">Latest public videos below</p></div>
          <div className={card}><div className="flex items-center gap-2 text-sm text-muted-foreground"><ThumbsUp className="h-4 w-4" />Likes</div><p className="mt-3 text-2xl font-semibold">{counterLoading ? '…' : counterFailed ? '—' : formatCompactNumber(metrics.likes)}</p><p className="mt-1 text-xs text-muted-foreground">Latest public videos below</p></div>
          <div className={card}><div className="flex items-center gap-2 text-sm text-muted-foreground"><MessageSquare className="h-4 w-4" />Comments</div><p className="mt-3 text-2xl font-semibold">{counterLoading ? '…' : counterFailed ? '—' : formatCompactNumber(metrics.comments)}</p><p className="mt-1 text-xs text-muted-foreground">Latest public videos below</p></div>
        </div>
        {counterFailed && <div role="alert" className="mb-4 text-sm text-red-500">Could not load statistics for some videos. <button className="underline" onClick={() => void counters.refetch()}>Retry</button></div>}
        <div className="grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <section className={card}><div className="mb-4 flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">Latest videos</h2><Link href="/studio/videos" className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline">Go to content<ArrowRight className="h-4 w-4" /></Link></div>
            {recent.length ? <div className="space-y-4">{recent.map(video => <div key={video.id} className="flex gap-4 border-t pt-4 first:border-t-0 first:pt-0"><div className="w-28 shrink-0 sm:w-40"><Thumbnail video={video} /></div><div className="min-w-0 flex-1"><Link href={`/studio/videos/${video.id}/edit`} className="line-clamp-2 text-sm font-semibold hover:underline">{video.title}</Link><p className="mt-1 text-xs text-muted-foreground">{formatDistanceToNow(video.created_at)} · {video.visibility}</p><p className="mt-2 text-xs">{videoState(video)}</p></div></div>)}</div> : <div className="py-10 text-center"><Film className="mx-auto h-10 w-10 text-muted-foreground" /><p className="mt-3 text-sm font-medium">No videos yet</p><p className="mt-1 text-xs text-muted-foreground">Videos you upload will appear here.</p></div>}
          </section>
          <div className="space-y-5"><section className={card}><div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10"><Upload className="h-6 w-6 text-red-600" /></div><h2 className="text-lg font-semibold">Share your next video</h2><p className="mb-4 mt-2 text-sm text-muted-foreground">Upload a video and reach your audience.</p><Link href="/studio/upload" className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"><Plus className="h-4 w-4" />Upload videos</Link></section>
          <section className={card}><h2 className="text-lg font-semibold">Your channel</h2><p className="mt-3 truncate text-sm font-semibold">{channel.name}</p><p className="mt-1 text-xs text-muted-foreground">@{channel.slug}</p><div className="mt-4 flex flex-wrap gap-4"><Link href={`/channel/${channel.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:underline">View channel<ArrowRight className="h-4 w-4" /></Link><Link href={`/studio/channel?channelId=${channel.id}`} className="text-sm font-medium text-blue-600 hover:underline">Edit channel</Link></div></section></div>
        </div>
      </>}
    </>}
  </div>;
}
