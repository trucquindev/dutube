/**
 * Subscriptions API endpoints
 */

import { get, post, del, buildQueryString } from './client';
import type { ChannelVideo } from './channels';

export interface SubscriptionStatus {
  channelId: string;
  subscribed: boolean;
  subscriberCount: number;
}

export interface Subscription {
  id: string;
  name: string;
  slug: string;
  subscriber_count: number;
}

export interface SubscriptionsListResponse {
  items: Subscription[];
  page: number;
  limit: number;
  total: number;
}

export interface SubscriptionVideo extends ChannelVideo { channel: { id: string; name: string }; }
export interface SubscriptionFeedResponse { items: SubscriptionVideo[]; page: number; limit: number; total: number; }

export const getSubscriptionFeed = (token: string, options?: { page?: number; limit?: number; channelId?: string }) => get<SubscriptionFeedResponse>(`/users/me/subscriptions/videos${buildQueryString({ page: options?.page ?? 1, limit: options?.limit ?? 12, channelId: options?.channelId })}`, token);

export interface Subscriber {
  subscriberId: string;
  subscribedAt: string;
}

export interface SubscribersListResponse {
  items: Subscriber[];
  page: number;
  limit: number;
  total: number;
}

/**
 * Đăng ký channel
 * POST /channels/:channelId/subscribe
 */
export async function subscribeChannel(
  channelId: string,
  token: string
): Promise<SubscriptionStatus> {
  return post<SubscriptionStatus>(`/channels/${channelId}/subscribe`, undefined, token);
}

/**
 * Hủy đăng ký channel
 * DELETE /channels/:channelId/subscribe
 */
export async function unsubscribeChannel(
  channelId: string,
  token: string
): Promise<SubscriptionStatus> {
  return del<SubscriptionStatus>(`/channels/${channelId}/subscribe`, token);
}

/**
 * Lấy trạng thái đăng ký của user với channel
 * GET /channels/:channelId/subscription-status
 */
export async function getSubscriptionStatus(
  channelId: string,
  token: string
): Promise<SubscriptionStatus> {
  return get<SubscriptionStatus>(`/channels/${channelId}/subscription-status`, token);
}

/**
 * Lấy danh sách channels đã đăng ký
 * GET /users/me/subscriptions
 */
export async function getMySubscriptions(
  token: string,
  options?: {
    page?: number;
    limit?: number;
  }
): Promise<SubscriptionsListResponse> {
  const qs = buildQueryString({
    page: options?.page || 1,
    limit: options?.limit || 20,
  });

  return get<SubscriptionsListResponse>(`/users/me/subscriptions${qs}`, token);
}

/**
 * Lấy danh sách subscribers của channel (chỉ chủ channel)
 * GET /channels/:channelId/subscribers
 */
export async function getChannelSubscribers(
  channelId: string,
  token: string,
  options?: {
    page?: number;
    limit?: number;
  }
): Promise<SubscribersListResponse> {
  const qs = buildQueryString({
    page: options?.page || 1,
    limit: options?.limit || 20,
  });

  return get<SubscribersListResponse>(`/channels/${channelId}/subscribers${qs}`, token);
}
