/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { LIMIT_DEFAULT } from '@/constants/constants';
import { trpc } from '@/trpc/client';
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
  const [data] = trpc.studios.getMany.useSuspenseInfiniteQuery(
    {
      limit: LIMIT_DEFAULT,
    },
    {
      getNextPageParam: (lastPage: any) => lastPage.nextCursor,
    }
  );
  return <div>{JSON.stringify(data)}</div>;
};

export default VideosSections;
