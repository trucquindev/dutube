import { PlaylistsPage } from '@/modules/playlists/playlists-page';

export default async function Page({ searchParams }: { searchParams: Promise<{ playlistId?: string; channelId?: string }> }) {
  const { playlistId, channelId } = await searchParams;
  return <PlaylistsPage playlistId={playlistId} channelId={channelId} />;
}
