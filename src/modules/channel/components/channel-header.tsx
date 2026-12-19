/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, Check, Pencil, Share2 } from 'lucide-react';
import type { Channel } from '@/lib/api';
import { formatCompactNumber } from '@/lib/formatting';

export function ChannelHeader({ channel, own, subscribed, loading, onSubscribe, onEdit }: { channel: Channel; own: boolean; subscribed: boolean; loading: boolean; onSubscribe: () => void; onEdit: () => void }) {
  const [message, setMessage] = useState('');
  const [expanded, setExpanded] = useState(false);
  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); setMessage('Link copied'); }
    catch { setMessage('Copy the address from your browser to share.'); }
  };
  return <div>
    {channel.banner_url && <div className="relative mb-6 aspect-[6/1] min-h-28 overflow-hidden rounded-xl bg-muted sm:aspect-[7/1]"><img src={channel.banner_url} alt={`${channel.name} banner`} className="h-full w-full object-cover" /></div>}
    <div className="flex flex-col gap-5 py-4 sm:flex-row sm:items-center sm:gap-6 sm:py-6">
      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-red-600 text-4xl font-semibold text-white sm:h-36 sm:w-36 sm:text-5xl">{channel.name.slice(0, 1).toUpperCase()}</div>
      <div className="min-w-0 flex-1"><h1 className="break-words text-3xl font-bold sm:text-4xl">{channel.name}</h1><p className="mt-2 text-sm text-muted-foreground">@{channel.slug} · {formatCompactNumber(channel.subscriber_count)} subscribers</p>{channel.description && <div className="mt-2 max-w-2xl"><p className={`whitespace-pre-wrap text-sm text-muted-foreground ${expanded ? '' : 'line-clamp-2'}`}>{channel.description}</p><button onClick={() => setExpanded(!expanded)} className="mt-1 text-sm font-medium hover:underline">{expanded ? 'Show less' : 'More'}</button></div>}<div className="mt-4 flex flex-wrap items-center gap-2">{own ? <><button onClick={onEdit} className="flex items-center gap-2 rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background"><Pencil className="h-4 w-4" />Edit channel</button><Link href="/studio" className="rounded-full bg-muted px-4 py-2 text-sm font-medium hover:bg-muted/70">Studio</Link></> : <button onClick={onSubscribe} disabled={loading} className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium disabled:opacity-50 ${subscribed ? 'bg-muted hover:bg-muted/70' : 'bg-foreground text-background hover:opacity-80'}`}>{subscribed ? <Bell className="h-4 w-4" /> : null}{subscribed ? 'Subscribed' : 'Subscribe'}</button>}<button onClick={() => void share()} className="flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm font-medium hover:bg-muted/70"><Share2 className="h-4 w-4" />Share</button>{message && <span role="status" className="flex items-center gap-1 text-xs text-muted-foreground"><Check className="h-3 w-3" />{message}</span>}</div></div>
    </div>
  </div>;
}
