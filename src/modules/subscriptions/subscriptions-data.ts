export function subscriptionLastPage(total: number, limit: number): number {
  return Math.max(1, Math.ceil(total / limit));
}

export function subscriptionFeedQuery(page: number, channelId: string) {
  return { page, limit: 12, ...(channelId ? { channelId } : {}) };
}
