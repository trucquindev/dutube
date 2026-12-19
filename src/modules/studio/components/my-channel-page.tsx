'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowUpRight, ChevronDown, UserCircle } from 'lucide-react';
import { AuthModal } from '@/components/auth/auth-modal';
import { getMyChannels, type Channel } from '@/lib/api';
import { ChannelEditForm } from '@/modules/channel/components/channel-edit';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { dashboardChannel } from '../dashboard-data';
import { ChannelForm } from './studio-dashboard';

export function MyChannelPage({ channelId }: { channelId?: string }) {
  const { token } = useAuthToken();
  const queryClient = useQueryClient();
  const [authOpen, setAuthOpen] = useState(false);
  const [selected, setSelected] = useState(channelId ?? '');
  const [notice, setNotice] = useState('');
  useEffect(() => { if (channelId) setSelected(channelId); }, [channelId]);
  const channels = useQuery({ queryKey: ['studio-channels', token], queryFn: () => getMyChannels(token!), enabled: Boolean(token), retry: false });
  const channel = dashboardChannel(channels.data ?? [], selected);
  const sync = (updated: Channel) => {
    queryClient.setQueryData<Channel[]>(['studio-channels', token], current => current?.map(item => item.id === updated.id ? updated : item));
    queryClient.setQueryData(['public-channel', updated.id], updated);
    queryClient.setQueryData(['public-channel', updated.slug], updated);
    queryClient.setQueryData(['channels', 'detail', updated.id], updated);
    queryClient.setQueryData(['channels', 'slug', updated.slug], updated);
    void queryClient.invalidateQueries({ queryKey: ['channels', 'list'] });
  };

  if (!token) return <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center"><UserCircle className="mb-5 h-12 w-12 text-red-600" /><h1 className="text-2xl font-semibold">My channel</h1><p className="mt-3 text-sm text-muted-foreground">Sign in to manage your channel.</p><button onClick={() => setAuthOpen(true)} className="mt-6 rounded-full bg-blue-600 px-6 py-2 text-sm font-semibold text-white hover:bg-blue-700">Sign in</button><AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} /></div>;

  return <div className="mx-auto max-w-[1050px] px-4 py-7 sm:px-7 lg:px-9"><div className="mb-6 flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-semibold">My channel</h1><p className="mt-1 text-sm text-muted-foreground">Manage your channel name, handle, description and banner.</p></div>{channel && <Link href={`/channel/${channel.id}`} className="flex items-center gap-1 text-sm text-blue-600 hover:underline">View channel<ArrowUpRight className="h-4 w-4" /></Link>}</div>
    {channels.isPending ? <div aria-label="Loading channel" className="h-64 animate-pulse rounded-xl bg-muted" /> : channels.isError ? <div role="alert" className="rounded-xl border p-6 text-sm text-red-500">{channels.error.message} <button className="underline" onClick={() => void channels.refetch()}>Retry</button></div> : !channel ? <section className="rounded-xl border bg-card p-8 text-center"><h2 className="text-lg font-semibold">Create your channel</h2><p className="mb-4 mt-2 text-sm text-muted-foreground">Create a channel to manage its profile and upload videos.</p><ChannelForm token={token} /></section> : <>
      {channels.data.length > 1 && <label className="relative mb-5 block max-w-xs"><span className="sr-only">Select channel</span><select value={channel.id} onChange={event => { setSelected(event.target.value); setNotice(''); }} className="w-full appearance-none rounded-lg border bg-background px-3 py-2 pr-8 text-sm">{channels.data.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-2.5 h-4 w-4" /></label>}
      {notice && <p role="status" className="mb-4 text-sm text-green-600">{notice}</p>}
      <section className="rounded-xl border bg-card p-5 sm:p-7"><div className="mb-6 flex items-center gap-4"><div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-red-600 text-2xl font-semibold text-white">{channel.name.slice(0, 1).toUpperCase()}</div><div className="min-w-0"><p className="truncate text-lg font-semibold">{channel.name}</p><p className="text-sm text-muted-foreground">@{channel.slug} · {channel.subscriber_count.toLocaleString()} subscribers</p></div></div><ChannelEditForm key={channel.id} channel={channel} token={token} onBannerSaved={sync} onSaved={updated => { sync(updated); setNotice('Channel updated'); }} /></section>
    </>}
  </div>;
}
