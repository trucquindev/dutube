import { MyChannelPage } from '@/modules/studio/components/my-channel-page';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ channelId?: string }> }) {
  const { channelId } = await searchParams;
  return <MyChannelPage channelId={channelId} />;
}
