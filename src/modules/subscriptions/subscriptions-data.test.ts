import assert from 'node:assert/strict';
import { test } from 'node:test';
import { subscriptionFeedQuery, subscriptionLastPage } from './subscriptions-data';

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
