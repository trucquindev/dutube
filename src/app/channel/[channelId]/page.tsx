import type { Metadata } from 'next';
import { ApiError } from '@/lib/api';
import { ChannelPage } from '@/modules/channel/components/channel-page';
import { resolveChannel } from '@/modules/channel/channel-data';

interface Props { params: Promise<{ channelId: string }>; }

export default async function Page({ params }: Props) {
  const { channelId } = await params;
  return <ChannelPage channelId={channelId} />;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { channelId } = await params;
  try {
    const channel = await resolveChannel(channelId);
    return { title: `${channel.name} - VideoMind`, description: channel.description ?? `Watch videos from ${channel.name}`, openGraph: { title: channel.name, description: channel.description ?? undefined, images: channel.banner_url ? [{ url: channel.banner_url }] : undefined } };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { title: 'Channel not found - VideoMind' };
    console.error('Could not load channel metadata:', error);
    return { title: 'Channel - VideoMind' };
  }
}
