'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, ChevronDown, ExternalLink, Film, Globe2, Link2, LockKeyhole, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { AuthModal } from '@/components/auth/auth-modal';
import { deleteVideo, getMyVideos, type Video } from '@/lib/api';
import { getCounters } from '@/lib/api/interactions';
import { formatCompactNumber, formatDuration } from '@/lib/formatting';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { dashboardPublicVideo } from '../dashboard-data';
import { contentLastPage, contentQuery, contentState, emptyContentFilters, type ContentFilters } from '../content-data';

const field = 'rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:border-blue-500';
const iconButton = 'rounded-full p-2 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-40';
const stateColors: Record<string, string> = { green: 'bg-green-500', blue: 'bg-blue-500', red: 'bg-red-500', muted: 'bg-muted-foreground' };

function Visibility({ value }: { value: Video['visibility'] }) {
  const Icon = value === 'public' ? Globe2 : value === 'unlisted' ? Link2 : LockKeyhole;
  return <span className="inline-flex items-center gap-1.5 capitalize"><Icon className="h-4 w-4 text-muted-foreground" />{value}</span>;
}

function Thumbnail({ video }: { video: Video }) {
  return <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-md bg-muted sm:w-36">
    {video.thumbnail_url ? <Image src={video.thumbnail_url} alt={video.title} fill sizes="(max-width: 640px) 112px, 144px" className="object-cover" /> : <div className="flex h-full items-center justify-center"><Film className="h-7 w-7 text-muted-foreground" /></div>}
    {video.duration_seconds ? <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 text-[10px] text-white">{formatDuration(video.duration_seconds)}</span> : null}
  </div>;
}

function Filter({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: [string, string][] }) {
  return <label className="relative"><span className="sr-only">{label}</span><select value={value} onChange={event => onChange(event.target.value)} className={`${field} w-full appearance-none pr-8`}><option value="">{label}</option>{options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}</select><ChevronDown className="pointer-events-none absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" /></label>;
}

function Skeleton() {
  return <div aria-label="Loading videos" className="space-y-1 p-4">{[1, 2, 3, 4].map(item => <div key={item} className="flex animate-pulse gap-4 border-b py-4"><div className="h-16 w-28 rounded-md bg-muted sm:w-36" /><div className="flex-1 space-y-3"><div className="h-4 w-1/3 rounded bg-muted" /><div className="h-3 w-1/2 rounded bg-muted" /></div></div>)}</div>;
}

export function MyVideosPage() {
  const { token } = useAuthToken();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const [filters, setFilters] = useState<ContentFilters>(emptyContentFilters);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [deleting, setDeleting] = useState<Video | null>(null);
  useEffect(() => { const timeout = window.setTimeout(() => { setFilters(current => current.search === search ? current : { ...current, search }); setPage(1); }, 300); return () => window.clearTimeout(timeout); }, [search]);
  const query = contentQuery(filters, page, limit);
  const videos = useQuery({ queryKey: ['studio-content', token, query], queryFn: () => getMyVideos(token!, query), enabled: Boolean(token), retry: false });
  const publicVideos = videos.data?.items.filter(dashboardPublicVideo) ?? [];
  const counters = useQuery({ queryKey: ['studio-content-counters', publicVideos.map(video => video.id)], queryFn: async () => Promise.allSettled(publicVideos.map(async video => ({ videoId: video.id, data: await getCounters(video.id) }))), enabled: publicVideos.length > 0, retry: false });
  const counterById = new Map(counters.data?.flatMap(result => result.status === 'fulfilled' ? [[result.value.videoId, result.value.data] as const] : []));
  const counterFailed = counters.data?.some(result => result.status === 'rejected');
  const deleteMutation = useMutation({ mutationFn: (video: Video) => deleteVideo(video.id, token!), onSuccess: () => { setDeleting(null); void queryClient.invalidateQueries({ queryKey: ['studio-content'] }); void queryClient.invalidateQueries({ queryKey: ['studio-videos'] }); } });
  const total = videos.data?.total ?? 0;
  const lastPage = contentLastPage(total, limit);
  useEffect(() => { if (videos.data && page > lastPage) setPage(lastPage); }, [lastPage, page, videos.data]);
  useEffect(() => { if (!deleting) return; const close = (event: KeyboardEvent) => { if (event.key === 'Escape' && !deleteMutation.isPending) setDeleting(null); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, [deleting, deleteMutation.isPending]);

  const change = (key: keyof ContentFilters, value: string) => { setFilters(current => ({ ...current, [key]: value })); setPage(1); };
  const reset = () => { setFilters(emptyContentFilters); setSearch(''); setPage(1); };
  const hasFilters = Boolean(filters.search || filters.status || filters.moderationStatus || filters.processingStatus);

  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted"><Film className="h-9 w-9 text-red-600" /></div><h1 className="text-2xl font-semibold">Channel content</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to see and manage your videos.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;

  return <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 lg:px-9">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold">Channel content</h1><p className="mt-1 text-sm text-muted-foreground">Manage and monitor the videos on your channel.</p></div><Link href="/studio/upload" className="flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"><Plus className="h-4 w-4" />Upload videos</Link></div>
    <section className="overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center gap-3 border-b p-4"><label className="relative min-w-48 flex-1 sm:max-w-sm"><span className="sr-only">Search your videos</span><Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><input value={search} maxLength={100} onChange={event => setSearch(event.target.value)} placeholder="Search your videos" className={`${field} w-full pl-9 pr-8`} />{search && <button aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-2 top-2 text-muted-foreground"><X className="h-4 w-4" /></button>}</label>
        <Filter label="Status" value={filters.status} onChange={value => change('status', value)} options={[['draft', 'Draft'], ['published', 'Published'], ['archived', 'Archived']]} />
        <Filter label="Moderation" value={filters.moderationStatus} onChange={value => change('moderationStatus', value)} options={[['pending', 'Pending'], ['approved', 'Approved'], ['rejected', 'Rejected']]} />
        <Filter label="Processing" value={filters.processingStatus} onChange={value => change('processingStatus', value)} options={[['pending', 'Pending'], ['processing', 'Processing'], ['ready', 'Ready'], ['failed', 'Failed']]} />
        {hasFilters && <button onClick={reset} className="text-sm text-blue-600 hover:underline">Clear filters</button>}
      </div>
      {videos.isError ? <div role="alert" className="p-8 text-center text-sm"><p className="text-red-500">{videos.error.message}</p><button onClick={() => void videos.refetch()} className="mt-3 text-blue-600 hover:underline">Retry</button></div> : videos.isPending ? <Skeleton /> : !videos.data?.items.length ? <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center"><Film className="mb-4 h-12 w-12 text-muted-foreground" /><h2 className="text-lg font-semibold">{hasFilters ? 'No matching videos' : 'No videos yet'}</h2><p className="mt-2 text-sm text-muted-foreground">{hasFilters ? 'Try a different search or clear your filters.' : 'Upload your first video to get started.'}</p>{hasFilters ? <button onClick={reset} className="mt-4 text-sm text-blue-600 hover:underline">Clear filters</button> : <Link href="/studio/upload" className="mt-4 text-sm text-blue-600 hover:underline">Upload videos</Link>}</div> : <>
        {counterFailed && <div role="alert" className="border-b px-4 py-2 text-xs text-red-500">Some statistics could not be loaded. <button onClick={() => void counters.refetch()} className="underline">Retry</button></div>}
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b text-xs text-muted-foreground"><tr><th className="px-4 py-3 font-medium">Video</th><th className="px-3 py-3 font-medium">Visibility</th><th className="px-3 py-3 font-medium">Status</th><th className="px-3 py-3 font-medium">Date</th><th className="px-3 py-3 text-right font-medium">Views</th><th className="px-3 py-3 text-right font-medium">Comments</th><th className="px-3 py-3 text-right font-medium">Likes</th><th className="px-4 py-3 text-right font-medium">Actions</th></tr></thead><tbody>{videos.data.items.map(video => {
          const state = contentState(video);
          const eligible = dashboardPublicVideo(video);
          const stats = counterById.get(video.id);
          const stat = (value?: string) => value === undefined ? (eligible && counters.isPending ? '…' : '—') : formatCompactNumber(Number(value));
          return <tr key={video.id} className="border-b last:border-b-0 hover:bg-muted/30"><td className="max-w-[360px] px-4 py-4"><div className="flex items-center gap-3"><Link href={`/studio/videos/${video.id}/edit`}><Thumbnail video={video} /></Link><div className="min-w-0"><Link href={`/studio/videos/${video.id}/edit`} className="line-clamp-2 font-medium hover:underline">{video.title}</Link><p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{video.description || 'No description'}</p></div></div></td><td className="whitespace-nowrap px-3 py-4"><Visibility value={video.visibility} /></td><td className="whitespace-nowrap px-3 py-4"><span className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${stateColors[state.color]}`} />{state.label}</span></td><td className="whitespace-nowrap px-3 py-4 text-xs text-muted-foreground">{new Date(video.created_at).toLocaleDateString()}</td><td className="px-3 py-4 text-right">{stat(stats?.viewCount)}</td><td className="px-3 py-4 text-right">{stat(stats?.commentCount)}</td><td className="px-3 py-4 text-right">{stat(stats?.likeCount)}</td><td className="whitespace-nowrap px-4 py-4 text-right"><Link href={`/studio/videos/${video.id}/edit`} aria-label={`Edit ${video.title}`} title="Edit video" className={`${iconButton} inline-flex`}><Pencil className="h-4 w-4" /></Link>{eligible && <Link href={`/watch/${video.id}`} aria-label={`Watch ${video.title}`} title="Watch video" className={`${iconButton} inline-flex`}><ExternalLink className="h-4 w-4" /></Link>}<button onClick={() => { deleteMutation.reset(); setDeleting(video); }} aria-label={`Delete ${video.title}`} title="Delete video" className={`${iconButton} hover:text-red-500`}><Trash2 className="h-4 w-4" /></button></td></tr>;
        })}</tbody></table></div>
      </>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-xs text-muted-foreground"><p>{total ? `${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total} videos` : '0 videos'}</p><div className="flex items-center gap-3"><label className="flex items-center gap-2">Rows per page<select value={limit} onChange={event => { setLimit(Number(event.target.value)); setPage(1); }} className="rounded border bg-background px-2 py-1"><option value={10}>10</option><option value={20}>20</option><option value={50}>50</option></select></label><button disabled={page === 1 || videos.isPending} onClick={() => setPage(page - 1)} aria-label="Previous page" className={iconButton}><ChevronLeft className="h-4 w-4" /></button><span>Page {page} of {lastPage}</span><button disabled={page >= lastPage || videos.isPending} onClick={() => setPage(page + 1)} aria-label="Next page" className={iconButton}><ChevronRight className="h-4 w-4" /></button></div></div>
    </section>
    {deleting && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={event => { if (event.target === event.currentTarget && !deleteMutation.isPending) setDeleting(null); }}><section role="dialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-md rounded-xl border bg-card p-6 shadow-xl"><h2 id="delete-title" className="text-lg font-semibold">Delete video?</h2><p className="mt-2 break-words text-sm text-muted-foreground">“{deleting.title}” will be removed from your channel. This action cannot be undone.</p>{deleteMutation.isError && <p role="alert" className="mt-3 text-sm text-red-500">{deleteMutation.error.message}</p>}<div className="mt-6 flex justify-end gap-3"><button disabled={deleteMutation.isPending} onClick={() => setDeleting(null)} className="rounded-full px-4 py-2 text-sm hover:bg-muted">Cancel</button><button disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleting)} className="rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">{deleteMutation.isPending ? 'Deleting…' : 'Delete'}</button></div></section></div>}
  </div>;
}
