import { getMyChannels } from '../../lib/api/channels';
import { getMyChannelPlaylists } from '../../lib/api/playlists';

export async function libraryPlaylists(token: string) {
  const channels = await getMyChannels(token);
  const lists = await Promise.all(channels.map(channel => getMyChannelPlaylists(channel.id, token)));
  return lists.flat().sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
}
