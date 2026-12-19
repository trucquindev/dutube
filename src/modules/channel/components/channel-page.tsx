'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { ApiError, getChannelPlaylists, getChannelVideos, getSubscriptionStatus, getVideoCounters, subscribeChannel, unsubscribeChannel } from '@/lib/api';
import { syncSubscriptionCache } from '@/lib/api/subscription-cache';
import { AuthModal } from '@/components/auth/auth-modal';
import { ErrorState } from '@/components/common/error-state';
import { VideoGridSkeleton } from '@/components/common/loading-skeleton';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { channelLastPage, resolveChannel } from '../channel-data';
import { ChannelHeader } from './channel-header';
import { ChannelVideos } from './channel-videos';
import { ChannelPlaylists } from './channel-playlists';
import { ChannelEdit } from './channel-edit';

type Tab = 'videos' | 'playlists' | 'about';

export function ChannelPage({ channelId }: { channelId: string }) {
  const { token, user } = useAuthToken();
  const queryClient = useQueryClient();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('videos');
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const [authOpen, setAuthOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => { const timeout = window.setTimeout(() => { setTerm(search.trim()); setPage(1); }, 300); return () => window.clearTimeout(timeout); }, [search]);
  const channel = useQuery({ queryKey: ['public-channel', channelId], queryFn: () => resolveChannel(channelId), retry: false });
  const id = channel.data?.id;
  const own = Boolean(id && channel.data?.owner_id === user?.id);
  useEffect(() => { if (own && new URLSearchParams(window.location.search).get('edit') === '1') setEditOpen(true); }, [own]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 4000); return () => window.clearTimeout(timer); }, [notice]);
  const subscription = useQuery({ queryKey: ['channel-subscription', id, token], queryFn: () => getSubscriptionStatus(id!, token!), enabled: Boolean(id && token && !own), retry: false });
  const videos = useQuery({ queryKey: ['channel-videos', id, page, term], queryFn: () => getChannelVideos(id!, { page, limit: 12, search: term || undefined }), enabled: Boolean(id && tab === 'videos'), retry: false });
  const playlists = useQuery({ queryKey: ['channel-playlists', id], queryFn: () => getChannelPlaylists(id!), enabled: Boolean(id && tab === 'playlists'), retry: false });
  const counters = useQueries({ queries: (videos.data?.items ?? []).map(video => ({ queryKey: ['channel-video-counter', video.id], queryFn: () => getVideoCounters(video.id), retry: false, staleTime: 60000 })) });
  const views = Object.fromEntries((videos.data?.items ?? []).flatMap((video, index) => counters[index]?.data ? [[video.id, counters[index].data!.viewCount]] : []));
  const subscribe = useMutation({ mutationFn: () => subscription.data?.subscribed ? unsubscribeChannel(id!, token!) : subscribeChannel(id!, token!), onSuccess: result => { void syncSubscriptionCache(queryClient, result); queryClient.setQueryData(['public-channel', channelId], channel.data ? { ...channel.data, subscriber_count: result.subscriberCount } : channel.data); } });
  const lastPage = channelLastPage(videos.data?.total ?? 0, 12);
  useEffect(() => { if (videos.data && page > lastPage) setPage(lastPage); }, [videos.data, page, lastPage]);

  if (channel.isPending) return <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-7"><div className="mb-8 h-36 animate-pulse rounded-xl bg-muted" /><VideoGridSkeleton /></div>;
  if (channel.isError) return <div className="mx-auto max-w-3xl py-16"><ErrorState title={channel.error instanceof ApiError && channel.error.status === 404 ? 'Channel not found' : 'Could not load channel'} description={channel.error.message} action={{ label: 'Try again', onClick: () => void channel.refetch() }} /></div>;

  return <div className="mx-auto max-w-[1400px] px-4 pb-12 sm:px-7">
    <ChannelHeader channel={channel.data} own={own} subscribed={subscription.data?.subscribed ?? false} loading={subscribe.isPending} onSubscribe={() => token ? subscribe.mutate() : setAuthOpen(true)} onEdit={() => setEditOpen(true)} />
    {notice && <p role="status" className="mb-3 text-sm text-green-600">{notice}</p>}
    {(subscribe.isError || subscription.isError) && <p role="alert" className="mb-3 text-sm text-red-500">{subscribe.error?.message ?? subscription.error?.message}</p>}
    <nav aria-label="Channel sections" className="mb-6 flex gap-6 overflow-x-auto border-b">{([{ id: 'videos', label: 'Videos' }, { id: 'playlists', label: 'Playlists' }, { id: 'about', label: 'About' }] as const).map(item => <button key={item.id} aria-current={tab === item.id ? 'page' : undefined} onClick={() => setTab(item.id)} className={`whitespace-nowrap border-b-2 py-3 text-sm font-medium ${tab === item.id ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>{item.label}</button>)}</nav>
    {tab === 'videos' && <section><div className="mb-6 flex flex-wrap items-center gap-3"><label className="relative w-full sm:max-w-xs"><span className="sr-only">Search channel videos</span><Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><input value={search} onChange={event => setSearch(event.target.value)} maxLength={100} placeholder="Search channel" className="w-full rounded-full border bg-background py-2 pl-9 pr-8 text-sm outline-none focus:border-blue-500" />{search && <button aria-label="Clear channel search" onClick={() => setSearch('')} className="absolute right-3 top-2.5 text-muted-foreground"><X className="h-4 w-4" /></button>}</label></div>
      {videos.isPending ? <VideoGridSkeleton /> : videos.isError ? <ErrorState title="Could not load videos" description={videos.error.message} action={{ label: 'Try again', onClick: () => void videos.refetch() }} /> : !videos.data.items.length ? <div className="py-16 text-center"><h2 className="text-lg font-semibold">{term ? 'No matching videos' : 'No videos yet'}</h2><p className="mt-2 text-sm text-muted-foreground">{term ? 'Try another search.' : 'This channel has not published any videos yet.'}</p></div> : <><ChannelVideos videos={videos.data.items} views={views} />{counters.some(counter => counter.isError) && <p role="alert" className="mt-4 text-xs text-red-500">Some view counts could not be loaded. <button onClick={() => counters.forEach(counter => { if (counter.isError) void counter.refetch(); })} className="underline">Retry</button></p>}<div className="mt-8 flex items-center justify-center gap-4 text-sm"><button disabled={page === 1} onClick={() => setPage(page - 1)} className="rounded-full border px-4 py-2 disabled:opacity-40">Previous</button><span className="text-muted-foreground">Page {page} of {lastPage}</span><button disabled={page >= lastPage} onClick={() => setPage(page + 1)} className="rounded-full border px-4 py-2 disabled:opacity-40">Next</button></div></>}
    </section>}
    {tab === 'playlists' && <section>{playlists.isPending ? <div className="h-40 animate-pulse rounded-xl bg-muted" /> : playlists.isError ? <ErrorState title="Could not load playlists" description={playlists.error.message} action={{ label: 'Try again', onClick: () => void playlists.refetch() }} /> : !playlists.data.length ? <p className="py-16 text-center text-sm text-muted-foreground">No public playlists.</p> : <ChannelPlaylists playlists={playlists.data} />}</section>}
    {tab === 'about' && <section className="max-w-3xl py-3"><h2 className="text-lg font-semibold">About {channel.data.name}</h2><p className="mt-4 whitespace-pre-wrap text-sm">{channel.data.description || 'No description.'}</p><div className="mt-6 space-y-2 border-t pt-4 text-sm text-muted-foreground"><p>@{channel.data.slug}</p><p>{channel.data.subscriber_count.toLocaleString()} subscribers</p><p>Joined {new Date(channel.data.created_at).toLocaleDateString()}</p></div></section>}
    <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    {editOpen && own && token && <ChannelEdit channel={channel.data} token={token} onClose={() => setEditOpen(false)} onBannerSaved={updated => { queryClient.setQueryData(['public-channel', channelId], updated); queryClient.setQueryData(['channels', 'detail', updated.id], updated); }} onSaved={updated => { queryClient.setQueryData(['public-channel', channelId], updated); queryClient.setQueryData(['public-channel', updated.slug], updated); queryClient.setQueryData(['channels', 'detail', updated.id], updated); queryClient.setQueryData(['channels', 'slug', updated.slug], updated); void queryClient.invalidateQueries({ queryKey: ['channels', 'list'] }); void queryClient.invalidateQueries({ queryKey: ['studio-channels'] }); setEditOpen(false); setNotice('Channel updated'); if (channelId !== updated.id && channelId !== updated.slug) router.replace(`/channel/${updated.slug}`); }} />}
  </div>;
}
