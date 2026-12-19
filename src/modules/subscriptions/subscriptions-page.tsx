'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, RadioTower } from 'lucide-react';
import { getMySubscriptions, getSubscriptionFeed, getVideoCounters, unsubscribeChannel } from '@/lib/api';
import { AuthModal } from '@/components/auth/auth-modal';
import { ErrorState } from '@/components/common/error-state';
import { VideoCard } from '@/components/common/video-card';
import { VideoGrid } from '@/components/common/video-grid';
import { VideoGridSkeleton } from '@/components/common/loading-skeleton';
import { formatCompactNumber, formatDuration } from '@/lib/formatting';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { subscriptionFeedQuery, subscriptionLastPage } from './subscriptions-data';

export function SubscriptionsPage() {
  const { token } = useAuthToken();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const [tab, setTab] = useState<'videos' | 'channels'>('videos');
  const [selected, setSelected] = useState('');
  const [page, setPage] = useState(1);
  const [channelPage, setChannelPage] = useState(1);
  const [notice, setNotice] = useState('');
  const subscriptions = useQuery({ queryKey: ['subscriptions', token, channelPage], queryFn: () => getMySubscriptions(token!, { page: channelPage, limit: 100 }), enabled: Boolean(token), retry: false });
  const feed = useQuery({ queryKey: ['subscription-feed', token, page, selected], queryFn: () => getSubscriptionFeed(token!, subscriptionFeedQuery(page, selected)), enabled: Boolean(token && tab === 'videos'), retry: false });
  const counters = useQueries({ queries: (feed.data?.items ?? []).map(video => ({ queryKey: ['subscription-counter', video.id], queryFn: () => getVideoCounters(video.id), retry: false, staleTime: 60000 })) });
  const unsubscribe = useMutation({ mutationFn: (channelId: string) => unsubscribeChannel(channelId, token!), onSuccess: result => { if (selected === result.channelId) { setSelected(''); setPage(1); } void queryClient.invalidateQueries({ queryKey: ['subscriptions'] }); void queryClient.invalidateQueries({ queryKey: ['subscription-feed'] }); void queryClient.invalidateQueries({ queryKey: ['channel-subscription', result.channelId] }); setNotice('Unsubscribed'); } });
  const lastPage = subscriptionLastPage(feed.data?.total ?? 0, 12);
  const lastChannelPage = subscriptionLastPage(subscriptions.data?.total ?? 0, 100);
  useEffect(() => { if (feed.data && page > lastPage) setPage(lastPage); }, [feed.data, page, lastPage]);
  useEffect(() => { if (subscriptions.data && channelPage > lastChannelPage) setChannelPage(lastChannelPage); }, [subscriptions.data, channelPage, lastChannelPage]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 4000); return () => window.clearTimeout(timer); }, [notice]);

  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><RadioTower className="mb-5 h-12 w-12 text-red-600" /><h1 className="text-2xl font-semibold">Subscriptions</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to see the latest videos from channels you subscribe to.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;

  return <div className="mx-auto max-w-[1500px] px-4 pb-12 pt-6 sm:px-7"><h1 className="text-2xl font-semibold">Subscriptions</h1><p className="mt-1 text-sm text-muted-foreground">The latest from channels you follow.</p>
    <nav aria-label="Subscription sections" className="mt-5 flex gap-6 border-b">{([{ id: 'videos', label: 'Videos' }, { id: 'channels', label: 'Channels' }] as const).map(item => <button key={item.id} aria-current={tab === item.id ? 'page' : undefined} onClick={() => setTab(item.id)} className={`border-b-2 py-3 text-sm font-medium ${tab === item.id ? 'border-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>{item.label}</button>)}</nav>
    {notice && <p role="status" className="mt-4 text-sm text-green-600">{notice}</p>}
    {unsubscribe.isError && <p role="alert" className="mt-4 text-sm text-red-500">{unsubscribe.error.message}</p>}
    {subscriptions.isPending ? <div className="mt-6"><VideoGridSkeleton /></div> : subscriptions.isError ? <ErrorState title="Could not load subscriptions" description={subscriptions.error.message} action={{ label: 'Try again', onClick: () => void subscriptions.refetch() }} /> : !subscriptions.data.total ? <div className="py-16 text-center"><RadioTower className="mx-auto mb-4 h-10 w-10 text-muted-foreground" /><h2 className="text-lg font-semibold">No subscriptions yet</h2><p className="mt-2 text-sm text-muted-foreground">Subscribe to channels to see their latest videos here.</p><Link href="/search?type=channels" className="mt-4 inline-block text-sm text-blue-600 hover:underline">Find channels</Link></div> : <>
      {tab === 'videos' && <><div className="my-5 flex flex-wrap gap-2"><button onClick={() => { setSelected(''); setPage(1); }} className={`rounded-full px-4 py-2 text-sm ${!selected ? 'bg-foreground text-background' : 'bg-muted hover:bg-muted/70'}`}>All</button>{subscriptions.data.items.map(channel => <button key={channel.id} onClick={() => { setSelected(channel.id); setPage(1); }} className={`rounded-full px-4 py-2 text-sm ${selected === channel.id ? 'bg-foreground text-background' : 'bg-muted hover:bg-muted/70'}`}>{channel.name}</button>)}</div>
        {feed.isPending ? <VideoGridSkeleton /> : feed.isError ? <ErrorState title="Could not load subscription videos" description={feed.error.message} action={{ label: 'Try again', onClick: () => void feed.refetch() }} /> : !feed.data.items.length ? <div className="py-16 text-center"><h2 className="text-lg font-semibold">No videos yet</h2><p className="mt-2 text-sm text-muted-foreground">These channels have not published any public videos.</p></div> : <><VideoGrid>{feed.data.items.map((video, index) => <VideoCard key={video.id} videoId={video.id} title={video.title} thumbnail={video.thumbnailUrl ?? undefined} channelId={video.channelId} channelName={video.channel.name} views={counters[index]?.data?.viewCount} createdAt={video.publishedAt ?? video.createdAt} duration={video.durationSeconds ? formatDuration(video.durationSeconds) : undefined} />)}</VideoGrid>{counters.some(counter => counter.isError) && <p role="alert" className="mt-4 text-xs text-red-500">Some view counts could not be loaded. <button className="underline" onClick={() => counters.forEach(counter => { if (counter.isError) void counter.refetch(); })}>Retry</button></p>}<div className="mt-8 flex items-center justify-center gap-4 text-sm"><button disabled={page === 1} onClick={() => setPage(page - 1)} className="flex items-center gap-1 rounded-full border px-4 py-2 disabled:opacity-40"><ChevronLeft className="h-4 w-4" />Previous</button><span className="text-muted-foreground">Page {page} of {lastPage}</span><button disabled={page >= lastPage} onClick={() => setPage(page + 1)} className="flex items-center gap-1 rounded-full border px-4 py-2 disabled:opacity-40">Next<ChevronRight className="h-4 w-4" /></button></div></>}
      </>}
      {tab === 'channels' && <div className="mt-6 space-y-3">{subscriptions.data.items.map(channel => <div key={channel.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4"><Link href={`/channel/${channel.id}`} className="flex min-w-0 items-center gap-3"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-600 text-xl font-semibold text-white">{channel.name.slice(0, 1).toUpperCase()}</span><span className="min-w-0"><span className="block truncate text-sm font-semibold">{channel.name}</span><span className="block text-xs text-muted-foreground">@{channel.slug} · {formatCompactNumber(channel.subscriber_count)} subscribers</span></span></Link><button disabled={unsubscribe.isPending} onClick={() => unsubscribe.mutate(channel.id)} className="rounded-full bg-muted px-4 py-2 text-sm hover:bg-muted/70 disabled:opacity-50">Unsubscribe</button></div>)}</div>}
      {lastChannelPage > 1 && <div className="mt-6 flex items-center justify-center gap-4 text-sm"><button disabled={channelPage === 1} onClick={() => setChannelPage(channelPage - 1)} className="rounded-full border px-4 py-2 disabled:opacity-40">Previous channels</button><span className="text-muted-foreground">{channelPage} / {lastChannelPage}</span><button disabled={channelPage >= lastChannelPage} onClick={() => setChannelPage(channelPage + 1)} className="rounded-full border px-4 py-2 disabled:opacity-40">Next channels</button></div>}
    </>}
  </div>;
}
