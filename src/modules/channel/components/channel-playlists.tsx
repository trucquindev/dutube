'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, ListVideo } from 'lucide-react';
import { getPlaylistVideos, type Playlist } from '@/lib/api';

export function ChannelPlaylists({ playlists }: { playlists: Playlist[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{playlists.map(playlist => <section key={playlist.id} className="rounded-xl border p-4"><div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-muted"><ListVideo className="h-6 w-6" /></div><h2 className="text-base font-semibold">{playlist.name}</h2>{playlist.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{playlist.description}</p>}<button onClick={() => setOpen(open === playlist.id ? null : playlist.id)} aria-expanded={open === playlist.id} className="mt-4 flex items-center gap-2 text-sm font-medium text-blue-600 hover:underline">{open === playlist.id ? 'Hide videos' : 'View videos'}{open === playlist.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</button>{open === playlist.id && <PlaylistVideos playlistId={playlist.id} />}</section>)}</div>;
}

function PlaylistVideos({ playlistId }: { playlistId: string }) {
  const [page, setPage] = useState(1);
  const videos = useQuery({ queryKey: ['channel-playlist-videos', playlistId, page], queryFn: () => getPlaylistVideos(playlistId, { page, limit: 10 }), retry: false });
  if (videos.isPending) return <p className="mt-3 text-xs text-muted-foreground">Loading videos…</p>;
  if (videos.isError) return <p role="alert" className="mt-3 text-xs text-red-500">{videos.error.message} <button className="underline" onClick={() => void videos.refetch()}>Retry</button></p>;
  if (!videos.data.items.length) return <p className="mt-3 text-xs text-muted-foreground">No public videos.</p>;
  return <div className="mt-3 space-y-2">{videos.data.items.map(video => <Link key={video.id} href={`/watch/${video.id}`} className="block truncate text-sm hover:underline">{video.title}</Link>)}{videos.data.total > 10 && <div className="flex gap-3 text-xs text-blue-600"><button disabled={page === 1} onClick={() => setPage(page - 1)} className="disabled:opacity-40">Previous</button><button disabled={page * 10 >= videos.data.total} onClick={() => setPage(page + 1)} className="disabled:opacity-40">Next</button></div>}</div>;
}
