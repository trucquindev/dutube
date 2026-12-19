/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Play } from 'lucide-react';
import { AuthModal } from '@/components/auth/auth-modal';
import { ErrorState } from '@/components/common/error-state';
import { formatDistanceToNow, formatDuration } from '@/lib/formatting';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { useNotifications } from './notifications-data';

export function NotificationsPage() {
  const { token, user } = useAuthToken();
  const [authOpen, setAuthOpen] = useState(false);
  const { feed, items, read, unread, mark } = useNotifications(token, user?.id);
  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><Bell className="mb-5 h-12 w-12 text-red-600" /><h1 className="text-2xl font-semibold">Notifications</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to see new videos from channels you subscribe to.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;
  return <div className="mx-auto max-w-3xl px-4 pb-12 pt-6 sm:px-7"><div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold">Notifications</h1><p className="mt-1 text-sm text-muted-foreground">New videos from channels you subscribe to.</p></div><button disabled={!unread} onClick={() => mark(items.map(item => item.id))} className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm hover:bg-muted disabled:opacity-40"><CheckCheck className="h-4 w-4" />Mark all as read</button></div>
    {feed.isPending ? <div aria-label="Loading notifications" className="mt-6 space-y-4">{[1, 2, 3].map(item => <div key={item} className="h-24 animate-pulse rounded-xl bg-muted" />)}</div> : feed.isError ? <ErrorState title="Could not load notifications" description={feed.error.message} action={{ label: 'Try again', onClick: () => void feed.refetch() }} /> : !items.length ? <div className="py-20 text-center"><Bell className="mx-auto mb-4 h-12 w-12 text-muted-foreground" /><h2 className="text-lg font-semibold">No notifications yet</h2><p className="mt-2 text-sm text-muted-foreground">Subscribe to channels to see their new videos here.</p><Link href="/search?type=channels" className="mt-4 inline-block text-sm text-blue-600 hover:underline">Find channels</Link></div> : <div className="mt-6 space-y-2">{items.map(item => { const isRead = read.includes(item.id); return <article key={item.id} className={`flex items-center gap-3 rounded-xl p-3 sm:gap-4 ${isRead ? 'hover:bg-muted/40' : 'bg-muted/50 hover:bg-muted'}`}><span className={`h-2 w-2 shrink-0 rounded-full ${isRead ? 'bg-transparent' : 'bg-blue-600'}`} /><Link href={`/channel/${item.channelId}`} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-semibold text-white">{item.channel.name.slice(0, 1).toUpperCase()}</Link><Link href={`/watch/${item.id}`} onClick={() => mark([item.id])} className="min-w-0 flex-1"><p className="line-clamp-2 text-sm"><span className="font-semibold">{item.channel.name}</span> uploaded <span className="font-semibold">{item.title}</span></p><p className="mt-1 text-xs text-muted-foreground">{formatDistanceToNow(item.publishedAt ?? item.createdAt)}</p></Link><Link href={`/watch/${item.id}`} onClick={() => mark([item.id])} className="relative block aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-36">{item.thumbnailUrl ? <img src={item.thumbnailUrl} alt={item.title} loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><Play className="h-6 w-6 text-muted-foreground" /></div>}{item.durationSeconds ? <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1 text-[10px] text-white">{formatDuration(item.durationSeconds)}</span> : null}</Link></article>; })}</div>}
  </div>;
}
