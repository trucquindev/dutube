import { ApiError } from '../../lib/api/client';
import { getMyVideo, getVideo } from '../../lib/api/videos';
import { getChannel } from '../../lib/api/channels';
import { getWatchHistory, type WatchHistoryItem } from '../../lib/api/interactions';

export function historyWatchHref(videoId: string, position: number, progress: number): string {
  return position > 0 && progress < 0.95 ? `/watch/${videoId}?t=${Math.floor(position)}` : `/watch/${videoId}`;
}

export function historyLastPage(total: number, limit = 20): number {
  return Math.max(1, Math.ceil(total / limit));
}

export function historyGroup(date: string, now = new Date()): string {
  const value = new Date(date);
  if (value.toDateString() === now.toDateString()) return 'Today';
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (value.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return value.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

export async function historyVideo(videoId: string, token: string) {
  try { return await getVideo(videoId); }
  catch (error) {
    if (!(error instanceof ApiError) || ![403, 404].includes(error.status)) throw error;
    try { return await getMyVideo(videoId, token); }
    catch (ownerError) { if (ownerError instanceof ApiError && [403, 404].includes(ownerError.status)) return null; throw ownerError; }
  }
}

export async function searchWatchHistory(token: string, term: string): Promise<WatchHistoryItem[]> {
  const search = term.trim().toLocaleLowerCase();
  if (!search) return [];
  const matches: WatchHistoryItem[] = [];
  const channelNames = new Map<string, Promise<string>>();
  let page = 1;
  while (true) {
    const result = await getWatchHistory(token, page, 100);
    for (let index = 0; index < result.items.length; index += 10) {
      const batch = result.items.slice(index, index + 10);
      const found = await Promise.all(batch.map(async item => {
        const video = await historyVideo(item.videoId, token);
        if (!video) return null;
        if ([video.title, video.description ?? ''].some(value => value.toLocaleLowerCase().includes(search))) return item;
        if (video.channel?.name?.toLocaleLowerCase().includes(search)) return item;
        if (video.channel_id) {
          let channel = channelNames.get(video.channel_id);
          if (!channel) { channel = getChannel(video.channel_id).then(value => value.name).catch(error => { if (error instanceof ApiError && [403, 404].includes(error.status)) return ''; throw error; }); channelNames.set(video.channel_id, channel); }
          if ((await channel).toLocaleLowerCase().includes(search)) return item;
        }
        return null;
      }));
      matches.push(...found.filter((item): item is WatchHistoryItem => Boolean(item)));
    }
    if (page >= result.totalPages || !result.items.length) return matches;
    page += 1;
  }
}
