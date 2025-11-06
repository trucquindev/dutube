/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { InfiniteScroll } from '@/components/infinite-scroll';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { LIMIT_DEFAULT } from '@/constants/constants';
import { trpc } from '@/trpc/client';
import Link from 'next/link';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

const VideosSections = () => {
  return (
    <Suspense fallback={'Loading...'}>
      <ErrorBoundary fallback={<div>Something went wrong</div>}>
        <VideosSectionsSuspense />
      </ErrorBoundary>
    </Suspense>
  );
};
const VideosSectionsSuspense = () => {
  const [videos, query] = trpc.studios.getMany.useSuspenseInfiniteQuery(
    {
      limit: LIMIT_DEFAULT,
    },
    {
      getNextPageParam: (lastPage: any) => lastPage.nextCursor,
    }
  );
  return (
    <div>
      <div className="border=y">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="pl-6 w-[510px]">Video</TableHead>
              <TableHead>Visibility</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Views</TableHead>
              <TableHead className="text-right">Comments</TableHead>
              <TableHead className="text-right pr-6">Likes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {videos.pages.flatMap((page: any) =>
              page.items.map((video: any) => (
                <Link key={video.id} href={`/studio/videos/${video.id}`}>
                  <TableRow className="cursor-pointer hover:bg-muted/50">
                    <TableCell>{video.title}</TableCell>
                    <TableCell>Visibility</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Views</TableCell>
                    <TableCell>Comments</TableCell>
                    <TableCell>Likes</TableCell>
                  </TableRow>
                </Link>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      {JSON.stringify(videos)}
      <InfiniteScroll
        isManual={false}
        hasNextPage={query.hasNextPage}
        isFetchingNextPage={query.isFetchingNextPage}
        fetchNextPage={query.fetchNextPage}
      />
    </div>
  );
};

export default VideosSections;
