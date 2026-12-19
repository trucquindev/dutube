import { EditVideoPage } from '@/modules/studio/components/edit-video-page';

export const dynamic = 'force-dynamic';

export default async function EditVideoPageRoute({ params }: { params: Promise<{ videoId: string }> }) {
  const { videoId } = await params;
  return <EditVideoPage videoId={videoId} />;
}
