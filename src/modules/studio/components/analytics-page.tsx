/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, ChevronDown, Eye, MessageSquare, ThumbsUp } from 'lucide-react';
import { AuthModal } from '@/components/auth/auth-modal';
import { getChannelAnalytics, getMyChannels, type AnalyticsMetric } from '@/lib/api';
import { formatCompactNumber } from '@/lib/formatting';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { analyticsChart } from '../analytics-data';

const metrics = [{ id: 'views', label: 'Views', icon: Eye }, { id: 'likes', label: 'Likes', icon: ThumbsUp }, { id: 'comments', label: 'Comments', icon: MessageSquare }] as const;

export function AnalyticsPage() {
  const { token } = useAuthToken();
  const [authOpen, setAuthOpen] = useState(false);
  const [channelId, setChannelId] = useState('');
  const [days, setDays] = useState(28);
  const [metric, setMetric] = useState<AnalyticsMetric>('views');
  const channels = useQuery({ queryKey: ['studio-channels', token], queryFn: () => getMyChannels(token!), enabled: Boolean(token), retry: false });
  const channel = channels.data?.find(item => item.id === channelId) ?? channels.data?.[0];
  const analytics = useQuery({ queryKey: ['studio-analytics', channel?.id, days, token], queryFn: () => getChannelAnalytics(channel!.id, days, token!), enabled: Boolean(channel && token), retry: false });
  const chart = analyticsChart(analytics.data?.series ?? [], metric);

  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><BarChart3 className="mb-5 h-12 w-12 text-red-600" /><h1 className="text-2xl font-semibold">Analytics</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to see how your channel is performing.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;

  return <div className="mx-auto max-w-[1400px] px-4 py-7 sm:px-7 lg:px-9"><div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold">Channel analytics</h1><p className="mt-1 text-sm text-muted-foreground">See views, likes and comments over time.</p></div><div className="flex flex-wrap gap-3">{channels.data && channels.data.length > 1 && <label className="relative"><span className="sr-only">Select channel</span><select value={channel?.id ?? ''} onChange={event => setChannelId(event.target.value)} className="appearance-none rounded-full border bg-background py-2 pl-4 pr-9 text-sm">{channels.data.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-2.5 h-4 w-4" /></label>}<select aria-label="Analytics date range" value={days} onChange={event => setDays(Number(event.target.value))} className="rounded-full border bg-background px-4 py-2 text-sm"><option value={7}>Last 7 days</option><option value={28}>Last 28 days</option><option value={90}>Last 90 days</option></select></div></div>
    {channels.isPending ? <div aria-label="Loading channels" className="h-64 animate-pulse rounded-xl bg-muted" /> : channels.isError ? <p role="alert" className="text-sm text-red-500">{channels.error.message} <button className="underline" onClick={() => void channels.refetch()}>Retry</button></p> : !channel ? <div className="rounded-xl border p-8 text-center"><h2 className="text-lg font-semibold">Create a channel first</h2><Link href="/studio/channel" className="mt-3 inline-block text-sm text-blue-600 hover:underline">Go to My channel</Link></div> : analytics.isPending ? <div aria-label="Loading analytics" className="h-64 animate-pulse rounded-xl bg-muted" /> : analytics.isError ? <p role="alert" className="text-sm text-red-500">{analytics.error.message} <button className="underline" onClick={() => void analytics.refetch()}>Retry</button></p> : <>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">{metrics.map(item => <button key={item.id} onClick={() => setMetric(item.id)} className={`rounded-xl border bg-card p-5 text-left ${metric === item.id ? 'border-blue-500' : 'hover:bg-muted/40'}`}><span className="flex items-center gap-2 text-sm text-muted-foreground"><item.icon className="h-4 w-4" />{item.label}</span><span className="mt-3 block text-2xl font-semibold">{formatCompactNumber(analytics.data.totals[item.id])}</span><span className="mt-1 block text-xs text-muted-foreground">Last {days} days</span></button>)}</div>
      <section className="rounded-xl border bg-card p-5"><h2 className="text-lg font-semibold">{metrics.find(item => item.id === metric)?.label} over time</h2><p className="mt-1 text-xs text-muted-foreground">Daily totals in UTC. Likes and comments reflect records still active.</p><div className="mt-6 h-64"><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${metric} over the last ${days} days`} className="h-full w-full overflow-visible"><line x1="0" y1="100" x2="100" y2="100" stroke="currentColor" className="text-border" strokeWidth="0.4" /><line x1="0" y1="50" x2="100" y2="50" stroke="currentColor" className="text-border" strokeWidth="0.3" strokeDasharray="1 2" /><polyline points={chart.line} fill="none" stroke="currentColor" className="text-blue-600" strokeWidth="1" vectorEffect="non-scaling-stroke" /></svg></div><div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>{analytics.data.series[0]?.date}</span><span>{analytics.data.series.at(-1)?.date}</span></div></section>
      <section className="mt-6 rounded-xl border bg-card p-5"><h2 className="mb-4 text-lg font-semibold">Top videos</h2>{analytics.data.videos.length ? <div className="space-y-3">{analytics.data.videos.map(video => <div key={video.id} className="flex items-center justify-between gap-3 border-t pt-3 first:border-t-0 first:pt-0"><Link href={`/studio/videos/${video.id}/edit`} className="flex min-w-0 items-center gap-3">{video.thumbnailUrl ? <img src={video.thumbnailUrl} alt={video.title} className="h-12 w-20 shrink-0 rounded object-cover" /> : <div className="h-12 w-20 shrink-0 rounded bg-muted" />}<span className="truncate text-sm font-medium">{video.title}</span></Link><div className="shrink-0 text-right text-xs text-muted-foreground"><p>{formatCompactNumber(video.views)} views</p><p>{formatCompactNumber(video.likes)} likes · {formatCompactNumber(video.comments)} comments</p></div></div>)}</div> : <p className="text-sm text-muted-foreground">No videos in this channel yet.</p>}</section>
    </>}
  </div>;
}
