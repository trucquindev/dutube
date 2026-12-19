'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow, formatCompactNumber } from '@/lib/formatting';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { MoreVertical, Play } from 'lucide-react';
import { useState } from 'react';
import { AuthModal } from '@/components/auth/auth-modal';
import { useAuthToken } from '@/modules/watch/components/watch-auth';
import { useWatchLater } from '@/modules/watch-later/use-watch-later';

export interface VideoCardProps {
  videoId: string;
  thumbnail?: string;
  title: string;
  channelName: string;
  channelAvatar?: string;
  channelId?: string;
  views?: number | string;
  createdAt: Date | string;
  duration?: string;
}

export function VideoCard({
  videoId,
  thumbnail,
  title,
  channelName,
  channelAvatar,
  channelId,
  views,
  createdAt,
  duration,
}: VideoCardProps) {
  const publishedAt = typeof createdAt === 'string' ? new Date(createdAt) : createdAt;
  const { token } = useAuthToken();
  const [menu, setMenu] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const watchLater = useWatchLater(videoId, token, menu);

  return (
    <article>
      <Card className="group overflow-hidden border-0 bg-transparent shadow-none">
        {/* Thumbnail */}
        <Link href={`/watch/${videoId}`} className="relative block aspect-video w-full overflow-hidden rounded-xl bg-muted">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full bg-muted">
              <Play className="h-10 w-10 text-muted-foreground" />
            </div>
          )}
          {duration && (
            <div className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-xs text-white font-semibold">
              {duration}
            </div>
          )}
        </Link>

        {/* Info */}
        <div className="pb-3 pt-3">
          <div className="flex gap-3">
            {/* Channel Avatar */}
            <Avatar className="h-9 w-9 flex-shrink-0">
              <AvatarImage src={channelAvatar} />
              <AvatarFallback className="text-xs">
                {channelName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            {/* Title & Channel Info */}
            <div className="flex-1 min-w-0">
              <Link href={`/watch/${videoId}`}><h3 className="font-semibold text-sm line-clamp-2 text-foreground">{title}</h3></Link>
              <p className="text-xs text-muted-foreground mt-1">
                {channelId ? <Link href={`/channel/${channelId}`} className="hover:text-foreground" onClick={event => event.stopPropagation()}>{channelName}</Link> : channelName}
              </p>
              <p className="text-xs text-muted-foreground">
                {views === undefined ? '' : `${formatCompactNumber(Number(views))} views • `}{formatDistanceToNow(publishedAt)}
              </p>
            </div>
            <div className="relative shrink-0"><button aria-label={`More actions for ${title}`} aria-expanded={menu} onClick={() => setMenu(!menu)} className="rounded-full p-1 text-muted-foreground hover:bg-muted"><MoreVertical className="h-4 w-4" /></button>{menu && <div className="absolute right-0 top-7 z-20 w-48 rounded-lg border bg-card p-1 shadow-lg"><button onClick={() => { setMenu(false); if (token) watchLater.toggle(); else setAuthOpen(true); }} disabled={watchLater.pending} className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-muted disabled:opacity-40">{watchLater.saved ? 'Remove from Watch later' : 'Save to Watch later'}</button>{watchLater.error && <p className="px-3 py-1 text-xs text-red-500">{watchLater.error}</p>}</div>}</div>
          </div>
        </div>
      </Card>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </article>
  );
}
