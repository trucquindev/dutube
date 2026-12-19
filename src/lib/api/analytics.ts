import { get, buildQueryString } from './client';

export type AnalyticsMetric = 'views' | 'likes' | 'comments';
export interface AnalyticsPoint { date: string; views: number; likes: number; comments: number; }
export interface AnalyticsVideo { id: string; title: string; thumbnailUrl: string | null; views: number; likes: number; comments: number; }
export interface ChannelAnalytics { channelId: string; days: number; from: string; to: string; series: AnalyticsPoint[]; totals: { views: number; likes: number; comments: number }; videos: AnalyticsVideo[]; }

export const getChannelAnalytics = (channelId: string, days: number, token: string) => get<ChannelAnalytics>(`/interactions/channels/${channelId}/analytics${buildQueryString({ days })}`, token);
