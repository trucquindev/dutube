import { WatchView } from '@/modules/watch/ui/watch-view';

interface WatchPageProps {
  params: Promise<{
    videoId: string;
  }>;
}

export const metadata = {
  title: 'Watch - VideoMind',
  description: 'Watch videos and explore AI-powered insights',
};

export default async function WatchPage({ params }: WatchPageProps) {
  const { videoId } = await params;

  return <WatchView videoId={videoId} />;
}
