import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Channel, Video } from '../../lib/api';
import type { Counters } from '../../lib/api/interactions';
import { dashboardChannel, dashboardMetrics, dashboardPublicVideo, dashboardVideos } from './dashboard-data';

const channel = (id: string) => ({ id } as Channel);
const video = (id: string, channel_id: string, overrides: Partial<Video> = {}) => ({
  id, channel_id, visibility: 'public', status: 'published', moderation_status: 'approved', processing_status: 'ready', ...overrides,
} as Video);

test('selects the requested channel and falls back to the first available channel', () => {
  const channels = [channel('one'), channel('two')];
  assert.equal(dashboardChannel(channels, 'two'), channels[1]);
  assert.equal(dashboardChannel(channels, 'gone'), channels[0]);
  assert.equal(dashboardChannel([], null), undefined);
});

test('shows only the latest five videos belonging to the selected channel', () => {
  const videos = [video('0', 'other'), ...Array.from({ length: 7 }, (_, index) => video(String(index + 1), 'mine'))];
  assert.deepEqual(dashboardVideos(videos, 'mine').map(item => item.id), ['1', '2', '3', '4', '5']);
  assert.deepEqual(dashboardVideos(videos, 'missing'), []);
});

test('only requests public counters for published, approved and processed videos', () => {
  assert.equal(dashboardPublicVideo(video('1', 'mine')), true);
  assert.equal(dashboardPublicVideo(video('1', 'mine', { visibility: 'private' })), false);
  assert.equal(dashboardPublicVideo(video('1', 'mine', { status: 'draft' })), false);
  assert.equal(dashboardPublicVideo(video('1', 'mine', { moderation_status: 'pending' })), false);
  assert.equal(dashboardPublicVideo(video('1', 'mine', { processing_status: 'processing' })), false);
});

test('sums string counters from the displayed public videos without double-counting', () => {
  const counters = [
    { videoId: '1', viewCount: '12', likeCount: '3', dislikeCount: '5', commentCount: '2' },
    { videoId: '2', viewCount: '4', likeCount: '0', dislikeCount: '1', commentCount: '6' },
  ] satisfies Counters[];
  assert.deepEqual(dashboardMetrics(counters), { views: 16, likes: 3, comments: 8 });
  assert.deepEqual(dashboardMetrics([]), { views: 0, likes: 0, comments: 0 });
});
