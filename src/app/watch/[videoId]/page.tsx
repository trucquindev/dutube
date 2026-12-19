import { WatchView } from '@/modules/watch/ui/watch-view';

interface WatchPageProps {
  params: Promise<{
    videoId: string;
  }>;
  searchParams: Promise<{ t?: string }>;
}

export const metadata = {
  title: 'Watch - VideoMind',
  description: 'Watch videos and explore AI-powered insights',
};

export default async function WatchPage({ params, searchParams }: WatchPageProps) {
  const { videoId } = await params;
  const { t } = await searchParams;
  const parsed = Number(t);
  const initialTime = t && Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : undefined;

  return <WatchView videoId={videoId} initialTime={initialTime} />;
}
