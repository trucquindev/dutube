import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient } from '@tanstack/react-query';
import { subscriptionFeedQuery, subscriptionLastPage } from './subscriptions-data';
import { syncSubscriptionCache } from '../../lib/api/subscription-cache';

test('subscription feed filters only when a channel is selected', () => {
  assert.deepEqual(subscriptionFeedQuery(2, ''), { page: 2, limit: 12 });
  assert.deepEqual(subscriptionFeedQuery(1, 'channel'), { page: 1, limit: 12, channelId: 'channel' });
});

test('subscription pagination handles empty and final pages', () => {
  assert.equal(subscriptionLastPage(0, 12), 1);
  assert.equal(subscriptionLastPage(12, 12), 1);
  assert.equal(subscriptionLastPage(13, 12), 2);
  assert.equal(subscriptionLastPage(101, 100), 2);
});

test('subscription mutations immediately update status and invalidate list and feed caches', async () => {
  const client = new QueryClient();
  client.setQueryData(['channel-subscription', 'channel', 'token'], { subscribed: false });
  client.setQueryData(['watch-subscription', 'channel', 'token'], { subscribed: false });
  client.setQueryData(['subscriptions', 'token', 1], { items: [] });
  client.setQueryData(['subscriptions', 'my', 1, 20], { items: [] });
  client.setQueryData(['subscription-feed', 'token', 1, ''], { items: [] });
  await syncSubscriptionCache(client, { channelId: 'channel', subscribed: true, subscriberCount: 1 });
  assert.deepEqual(client.getQueryData(['channel-subscription', 'channel', 'token']), { channelId: 'channel', subscribed: true, subscriberCount: 1 });
  assert.deepEqual(client.getQueryData(['watch-subscription', 'channel', 'token']), { channelId: 'channel', subscribed: true, subscriberCount: 1 });
  assert.equal(client.getQueryState(['subscriptions', 'token', 1])?.isInvalidated, true);
  assert.equal(client.getQueryState(['subscriptions', 'my', 1, 20])?.isInvalidated, true);
  assert.equal(client.getQueryState(['subscription-feed', 'token', 1, ''])?.isInvalidated, true);
  client.clear();
});
