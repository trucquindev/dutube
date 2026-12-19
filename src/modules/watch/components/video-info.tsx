'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, ChevronDown, ChevronUp, Clock, Share2, ThumbsDown, ThumbsUp } from 'lucide-react';
import type { Video } from '@/lib/api';
import { useChannel } from '@/lib/api/hooks';
import { getSubscriptionStatus, subscribeChannel, unsubscribeChannel } from '@/lib/api/subscriptions';
import { syncSubscriptionCache } from '@/lib/api/subscription-cache';
import { getCounters, getVideoReaction, removeVideoReaction, setVideoReaction } from '@/lib/api/interactions';
import { formatCompactNumber } from '@/lib/formatting';
import { useAuthToken } from './watch-auth';
import { AuthModal } from '@/components/auth/auth-modal';
import { useWatchLater } from '@/modules/watch-later/use-watch-later';

export function VideoInfo({ video }: { video: Video; onChannelClick?: (channelId:string)=>void }) {
  const { token, user } = useAuthToken();
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const watchLater = useWatchLater(video.id, token);
  const channel = useChannel(video.channel_id);
  const counters = useQuery({ queryKey: ['watch-counters', video.id], queryFn: () => getCounters(video.id), retry: false });
  const reaction = useQuery({ queryKey: ['video-reaction', video.id, token], queryFn: () => getVideoReaction(video.id, token!), enabled: Boolean(token), retry: false });
  const subscription = useQuery({ queryKey: ['watch-subscription', video.channel_id, token], queryFn: () => getSubscriptionStatus(video.channel_id, token!), enabled: Boolean(token), retry: false });
  const react = useMutation({ mutationFn: (type: 'LIKE'|'DISLIKE'): Promise<unknown> => reaction.data?.reaction?.type === type ? removeVideoReaction(video.id, token!) : setVideoReaction(video.id, type, token!), onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['video-reaction', video.id] }); void queryClient.invalidateQueries({ queryKey: ['watch-counters', video.id] }); void queryClient.invalidateQueries({ queryKey: ['liked-videos'] }); } });
  const subscribe = useMutation({ mutationFn: () => subscription.data?.subscribed ? unsubscribeChannel(video.channel_id, token!) : subscribeChannel(video.channel_id, token!), onSuccess: result => { void syncSubscriptionCache(queryClient, result); } });
  const own = channel.data?.owner_id === user?.id;
  const views = counters.data?.viewCount;
  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setMessage('Link copied'); }
    catch { setMessage('Copy the address from your browser to share.'); }
    window.setTimeout(() => setMessage(''), 3000);
  };

  return <section>
    <h1 className="mt-3 text-xl font-bold leading-7">{video.title}</h1>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <Link href={`/channel/${video.channel_id}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600 text-lg font-semibold text-white">{channel.data?.name?.slice(0,1).toUpperCase() ?? 'V'}</Link>
        <Link href={`/channel/${video.channel_id}`} className="min-w-0"><div className="truncate text-sm font-semibold">{channel.data?.name ?? 'VideoMind'}</div><div className="text-xs text-muted-foreground">{channel.data?.subscriber_count !== undefined ? `${formatCompactNumber(channel.data.subscriber_count)} subscribers` : ''}</div></Link>
        {own ? <span className="rounded-full bg-muted px-4 py-2 text-sm">Your channel</span> : <button disabled={!token || subscribe.isPending} onClick={() => subscribe.mutate()} className={`rounded-full px-4 py-2 text-sm font-medium disabled:opacity-50 ${subscription.data?.subscribed ? 'bg-muted' : 'bg-foreground text-background'}`}>{subscription.data?.subscribed ? <span className="flex items-center gap-1"><Bell className="h-4 w-4" />Subscribed</span> : 'Subscribe'}</button>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex overflow-hidden rounded-full bg-muted"><button aria-label="Like video" disabled={!token || react.isPending} onClick={() => react.mutate('LIKE')} className={`flex items-center gap-2 px-4 py-2 text-sm disabled:opacity-50 ${reaction.data?.reaction?.type === 'LIKE' ? 'text-blue-600' : ''}`}><ThumbsUp className="h-5 w-5" />{counters.data ? formatCompactNumber(Number(counters.data.likeCount)) : ''}</button><span className="my-2 w-px bg-border" /><button aria-label="Dislike video" disabled={!token || react.isPending} onClick={() => react.mutate('DISLIKE')} className={`px-4 py-2 disabled:opacity-50 ${reaction.data?.reaction?.type === 'DISLIKE' ? 'text-blue-600' : ''}`}><ThumbsDown className="h-5 w-5" /></button></div>
        <button onClick={() => void share()} className="flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm font-medium"><Share2 className="h-5 w-5" />Share</button>
        <button onClick={() => token ? watchLater.toggle() : setAuthOpen(true)} disabled={watchLater.pending} className={`flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm font-medium disabled:opacity-50 ${watchLater.saved ? 'text-blue-600' : ''}`}><Clock className="h-5 w-5" />{watchLater.saved ? 'Saved' : 'Watch later'}</button>
      </div>
    </div>
    {message && <p className="mt-2 text-sm text-muted-foreground">{message}</p>}
    {(react.isError || subscribe.isError) && <p className="mt-2 text-sm text-red-500">{react.error?.message || subscribe.error?.message || 'Could not update. Please try again.'}</p>}
    {counters.isError && <p className="mt-2 text-sm text-red-500">{counters.error.message || 'Could not load counters.'}</p>}
    {watchLater.error && <p className="mt-2 text-sm text-red-500">{watchLater.error}</p>}
    <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    <div className="mt-4 rounded-xl bg-muted p-3 text-sm"><div className="font-semibold">{views !== undefined ? `${Number(views).toLocaleString()} views` : ''}{views !== undefined ? ' • ' : ''}{new Date(video.published_at ?? video.created_at).toLocaleDateString()}</div><p className={`mt-1 whitespace-pre-wrap ${expanded ? '' : 'line-clamp-3'}`}>{video.description || 'No description.'}</p><button onClick={() => setExpanded(!expanded)} className="mt-2 flex items-center gap-1 font-semibold">{expanded ? 'Show less' : 'Show more'}{expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</button></div>
  </section>;
}
