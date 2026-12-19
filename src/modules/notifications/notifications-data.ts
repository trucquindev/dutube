'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getSubscriptionFeed } from '@/lib/api';

const event = 'videomind-notifications-read';
const key = (userId: string) => `videomind-notifications:${userId}`;

export function readNotifications(userId?: string): string[] {
  if (!userId || typeof window === 'undefined') return [];
  try { const value: unknown = JSON.parse(localStorage.getItem(key(userId)) ?? '[]'); return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []; } catch { return []; }
}

export function markNotificationsRead(userId: string, ids: string[]) {
  if (typeof window === 'undefined') return;
  const next = [...new Set([...readNotifications(userId), ...ids])].slice(-500);
  localStorage.setItem(key(userId), JSON.stringify(next));
  window.dispatchEvent(new Event(event));
}

export function useNotifications(token?: string, userId?: string) {
  const [read, setRead] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setRead(readNotifications(userId));
    const storage = (value: StorageEvent) => { if (!userId || value.key === key(userId) || value.key === null) sync(); };
    sync(); window.addEventListener(event, sync); window.addEventListener('storage', storage);
    return () => { window.removeEventListener(event, sync); window.removeEventListener('storage', storage); };
  }, [userId]);
  const feed = useQuery({ queryKey: ['notifications', token], queryFn: () => getSubscriptionFeed(token!, { page: 1, limit: 50 }), enabled: Boolean(token), staleTime: 60000, retry: false });
  const items = feed.data?.items ?? [];
  const unread = items.filter(item => !read.includes(item.id)).length;
  return { feed, items, read, unread, mark: (ids: string[]) => { if (userId) markNotificationsRead(userId, ids); } };
}
