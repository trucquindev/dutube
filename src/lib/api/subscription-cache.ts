import type { QueryClient } from '@tanstack/react-query';
import type { SubscriptionStatus } from './subscriptions';

export function syncSubscriptionCache(client: QueryClient, result: SubscriptionStatus) {
  for (const key of [['channel-subscription', result.channelId], ['watch-subscription', result.channelId], ['subscriptions', 'status', result.channelId]]) {
    client.setQueriesData({ queryKey: key }, result);
  }
  return Promise.all([
    client.invalidateQueries({ queryKey: ['subscriptions'] }),
    client.invalidateQueries({ queryKey: ['subscription-feed'] }),
    client.invalidateQueries({ queryKey: ['notifications'] }),
    client.invalidateQueries({ queryKey: ['channels', 'detail', result.channelId] }),
    client.invalidateQueries({ queryKey: ['public-channel'] }),
  ]);
}
