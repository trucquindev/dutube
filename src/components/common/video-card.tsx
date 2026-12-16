'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow, formatCompactNumber } from '@/lib/formatting';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';

export interface VideoCardProps {
  videoId: string;
  thumbnail?: string;
  title: string;
  channelName: string;
  channelAvatar?: string;
  views: number;
  createdAt: Date | string;
  duration?: string;
}

export function VideoCard({
  videoId,
  thumbnail,
  title,
  channelName,
  channelAvatar,
  views,
  createdAt,
  duration,
}: VideoCardProps) {
  const publishedAt = typeof createdAt === 'string' ? new Date(createdAt) : createdAt;

  return (
    <Link href={`/watch/${videoId}`}>
      <Card className="group overflow-hidden transition-shadow hover:shadow-lg">
        {/* Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden bg-muted">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={title}
              fill
              className="object-cover transition-transform group-hover:scale-105"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full bg-muted">
              <span className="text-muted-foreground">No thumbnail</span>
            </div>
          )}
          {duration && (
            <div className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-1 text-xs text-white font-semibold">
              {duration}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-lg">
          <div className="flex gap-md">
            {/* Channel Avatar */}
            <Avatar className="h-10 w-10 flex-shrink-0">
              <AvatarImage src={channelAvatar} />
              <AvatarFallback className="text-xs">
                {channelName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            {/* Title & Channel Info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary transition-colors">
                {title}
              </h3>
              <p className="text-xs text-muted-foreground mt-1 hover:text-foreground transition-colors">
                {channelName}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatCompactNumber(views)} views • {formatDistanceToNow(publishedAt)}
              </p>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
