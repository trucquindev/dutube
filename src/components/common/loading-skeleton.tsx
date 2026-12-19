"use client";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function VideoCardSkeleton() {
  return (
    <Card className="overflow-hidden border-0 bg-transparent shadow-none">
      {/* Thumbnail skeleton */}
      <Skeleton className="aspect-video w-full rounded-xl" />

      {/* Info skeleton */}
      <div className="pb-3 pt-3">
        <div className="flex gap-3">
          {/* Avatar skeleton */}
          <Skeleton className="h-9 w-9 rounded-full flex-shrink-0" />

          {/* Text skeleton */}
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      </div>
    </Card>
  );
}

export interface VideoGridSkeletonProps {
  count?: number;
}

export function VideoGridSkeleton({ count = 8 }: VideoGridSkeletonProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-x-4 gap-y-7">
      {Array.from({ length: count }).map((_, i) => (
        <VideoCardSkeleton key={i} />
      ))}
    </div>
  );
}
