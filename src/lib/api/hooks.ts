/**
 * React Query hooks cho REST API
 * Sử dụng TanStack Query
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import * as api from '@/lib/api';
import type {
  Category,
  CategoriesListResponse,
  Video,
  VideoPlayback,
  VideosListResponse,
  PublicVideoQuery,
  CreateVideoPayload,
  UpdateVideoPayload,
  User,
  Channel,
  ChannelsListResponse,
  CreateChannelPayload,
  UpdateChannelPayload,
  Playlist,
  PlaylistVideosResponse,
  CreatePlaylistPayload,
  UpdatePlaylistPayload,
  SubscriptionStatus,
  SubscriptionsListResponse,
  TranscriptResponse,
  SummaryResponse,
  AskResponse,
  AiChatSession,
  AiSessionMessagesResponse,
} from '@/lib/api';

/**
 * Query Keys
 */
export const queryKeys = {
  categories: {
    all: ['categories'] as const,
    list: (page?: number, limit?: number, search?: string) =>
      ['categories', 'list', page, limit, search] as const,
    tree: ['categories', 'tree'] as const,
    detail: (id: string) => ['categories', 'detail', id] as const,
  },
  videos: {
    all: ['videos'] as const,
    list: (query?: PublicVideoQuery) => ['videos', 'list', query] as const,
    search: (search: string, query?: PublicVideoQuery) =>
      ['videos', 'search', search, query] as const,
    trending: (query?: PublicVideoQuery) => ['videos', 'trending', query] as const,
    detail: (id: string) => ['videos', 'detail', id] as const,
    playback: (id: string) => ['videos', 'playback', id] as const,
    related: (id: string, query?: PublicVideoQuery) =>
      ['videos', 'related', id, query] as const,
    my: {
      all: ['videos', 'my'] as const,
      list: (query?: Record<string, unknown>) => ['videos', 'my', 'list', query] as const,
      detail: (id: string) => ['videos', 'my', 'detail', id] as const,
    },
  },
  users: {
    all: ['users'] as const,
    detail: (id: string) => ['users', 'detail', id] as const,
    me: ['users', 'me'] as const,
  },
  channels: {
    all: ['channels'] as const,
    list: (page?: number, limit?: number, search?: string) =>
      ['channels', 'list', page, limit, search] as const,
    myChannels: ['channels', 'my'] as const,
    bySlug: (slug: string) => ['channels', 'slug', slug] as const,
    detail: (id: string) => ['channels', 'detail', id] as const,
    videos: (id: string, page?: number, limit?: number) =>
      ['channels', id, 'videos', page, limit] as const,
    playlists: (id: string, page?: number, limit?: number) =>
      ['channels', id, 'playlists', page, limit] as const,
  },
  subscriptions: {
    all: ['subscriptions'] as const,
    myList: (page?: number, limit?: number) =>
      ['subscriptions', 'my', page, limit] as const,
    status: (channelId: string) => ['subscriptions', 'status', channelId] as const,
    channelSubscribers: (channelId: string, page?: number, limit?: number) =>
      ['subscriptions', 'subscribers', channelId, page, limit] as const,
  },
  playlists: {
    all: ['playlists'] as const,
    detail: (id: string) => ['playlists', 'detail', id] as const,
    videos: (id: string, page?: number, limit?: number) =>
      ['playlists', id, 'videos', page, limit] as const,
  },
  ai: {
    all: ['ai'] as const,
    transcript: (videoId: string, language?: string) =>
      ['ai', 'transcript', videoId, language] as const,
    summary: (videoId: string, language?: string) =>
      ['ai', 'summary', videoId, language] as const,
    chatSessions: {
      all: ['ai', 'chat', 'sessions'] as const,
      detail: (sessionId: string) => ['ai', 'chat', 'sessions', 'detail', sessionId] as const,
      messages: (sessionId: string) =>
        ['ai', 'chat', 'sessions', sessionId, 'messages'] as const,
    },
  },
};

/**
 * Categories Hooks
 */

export function useCategories(
  options?: UseQueryOptions<CategoriesListResponse>
) {
  return useQuery({
    queryKey: queryKeys.categories.list(),
    queryFn: () => api.getCategories(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  });
}

export function useCategoriesTree(
  options?: UseQueryOptions<api.CategoriesTreeResponse[]>
) {
  return useQuery({
    queryKey: queryKeys.categories.tree,
    queryFn: () => api.getCategoriesTree(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  });
}

export function useCategory(
  categoryId: string,
  options?: UseQueryOptions<Category>
) {
  return useQuery({
    queryKey: queryKeys.categories.detail(categoryId),
    queryFn: () => api.getCategory(categoryId),
    enabled: !!categoryId,
    ...options,
  });
}

/**
 * Videos Hooks
 */

export function useVideos(
  query?: PublicVideoQuery,
  options?: UseQueryOptions<VideosListResponse>
) {
  return useQuery({
    queryKey: queryKeys.videos.list(query),
    queryFn: () => api.getVideos(query),
    staleTime: 1000 * 60 * 1, // 1 minute
    ...options,
  });
}

export function useSearchVideos(
  search: string,
  query?: PublicVideoQuery,
  options?: UseQueryOptions<VideosListResponse>
) {
  return useQuery({
    queryKey: queryKeys.videos.search(search, query),
    queryFn: () => api.searchVideos(search, query),
    enabled: !!search,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...options,
  });
}

export function useTrendingVideos(
  query?: PublicVideoQuery,
  options?: UseQueryOptions<VideosListResponse>
) {
  return useQuery({
    queryKey: queryKeys.videos.trending(query),
    queryFn: () => api.getTrendingVideos(query),
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  });
}

export function useVideo(
  videoId: string,
  options?: UseQueryOptions<Video>
) {
  return useQuery({
    queryKey: queryKeys.videos.detail(videoId),
    queryFn: () => api.getVideo(videoId),
    enabled: !!videoId,
    ...options,
  });
}

export function useVideoPlayback(
  videoId: string,
  options?: UseQueryOptions<VideoPlayback>
) {
  return useQuery({
    queryKey: queryKeys.videos.playback(videoId),
    queryFn: () => api.getVideoPlayback(videoId),
    enabled: !!videoId,
    staleTime: 1000 * 60 * 30,
    gcTime: 1000 * 60 * 60,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    ...options,
  });
}

export function useRelatedVideos(
  videoId: string,
  query?: PublicVideoQuery,
  options?: UseQueryOptions<VideosListResponse>
) {
  return useQuery({
    queryKey: queryKeys.videos.related(videoId, query),
    queryFn: () => api.getRelatedVideos(videoId, query),
    enabled: !!videoId,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...options,
  });
}

export function useMyVideos(
  token: string,
  query?: Record<string, unknown>,
  options?: UseQueryOptions<VideosListResponse>
) {
  return useQuery({
    queryKey: queryKeys.videos.my.list(query),
    queryFn: () => api.getMyVideos(token, query as api.MyVideoQuery),
    enabled: !!token,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...options,
  });
}

export function useMyVideo(
  videoId: string,
  token: string,
  options?: UseQueryOptions<Video>
) {
  return useQuery({
    queryKey: queryKeys.videos.my.detail(videoId),
    queryFn: () => api.getMyVideo(videoId, token),
    enabled: !!videoId && !!token,
    ...options,
  });
}

export function useVideoProcessingStatus(
  videoId: string,
  token: string,
  options?: UseQueryOptions<api.ProcessingStatusResponse>
) {
  return useQuery({
    queryKey: ['videos', 'processing-status', videoId],
    queryFn: () => api.getVideoProcessingStatus(videoId, token),
    enabled: !!videoId && !!token,
    refetchInterval: 2000, // Poll every 2 seconds
    ...options,
  });
}

/**
 * Videos Mutations
 */

export function useCreateVideo(
  options?: UseMutationOptions<Video, Error, { payload: CreateVideoPayload; token: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ payload, token }) => api.createVideo(payload, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.videos.my.all });
    },
    ...options,
  });
}

export function useUpdateVideo(
  options?: UseMutationOptions<
    Video,
    Error,
    { videoId: string; payload: UpdateVideoPayload; token: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ videoId, payload, token }) => api.updateVideo(videoId, payload, token),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.videos.my.detail(variables.videoId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.videos.my.all });
    },
    ...options,
  });
}

export function useDeleteVideo(
  options?: UseMutationOptions<{ success: boolean }, Error, { videoId: string; token: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ videoId, token }) => api.deleteVideo(videoId, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.videos.my.all });
    },
    ...options,
  });
}

/**
 * Users Hooks
 */

export function useUser(
  userId: string,
  token?: string,
  options?: UseQueryOptions<User>
) {
  return useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: () => api.getUser(userId, token),
    enabled: !!userId,
    staleTime: 1000 * 60 * 10, // 10 minutes
    ...options,
  });
}

/**
 * Channels Hooks
 */

export function useChannels(
  options?: {
    page?: number;
    limit?: number;
    search?: string;
  },
  queryOptions?: UseQueryOptions<ChannelsListResponse>
) {
  return useQuery({
    queryKey: queryKeys.channels.list(options?.page, options?.limit, options?.search),
    queryFn: () => api.getChannels(options),
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...queryOptions,
  });
}

export function useMyChannels(
  token: string,
  options?: {
    page?: number;
    limit?: number;
  },
  queryOptions?: UseQueryOptions<ChannelsListResponse>
) {
  return useQuery({
    queryKey: queryKeys.channels.myChannels,
    queryFn: () => api.getMyChannels(token, options),
    enabled: !!token,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...queryOptions,
  });
}

export function useChannelBySlug(
  slug: string,
  options?: UseQueryOptions<Channel>
) {
  return useQuery({
    queryKey: queryKeys.channels.bySlug(slug),
    queryFn: () => api.getChannelBySlug(slug),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  });
}

export function useChannel(
  channelId: string,
  options?: UseQueryOptions<Channel>
) {
  return useQuery({
    queryKey: queryKeys.channels.detail(channelId),
    queryFn: () => api.getChannel(channelId),
    enabled: !!channelId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  });
}

export function useChannelVideos(
  channelId: string,
  options?: {
    page?: number;
    limit?: number;
    search?: string;
  },
  queryOptions?: UseQueryOptions<Record<string, unknown>>
) {
  return useQuery({
    queryKey: queryKeys.channels.videos(channelId, options?.page, options?.limit),
    queryFn: () => api.getChannelVideos(channelId, options),
    enabled: !!channelId,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...queryOptions,
  });
}

export function useChannelPlaylists(
  channelId: string,
  options?: {
    page?: number;
    limit?: number;
  },
  queryOptions?: UseQueryOptions<Record<string, unknown>>
) {
  return useQuery({
    queryKey: queryKeys.channels.playlists(channelId, options?.page, options?.limit),
    queryFn: () => api.getChannelPlaylists(channelId, options),
    enabled: !!channelId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...queryOptions,
  });
}

export function useCreateChannel(
  options?: UseMutationOptions<Channel, Error, { payload: CreateChannelPayload; token: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ payload, token }) => api.createChannel(payload, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.channels.myChannels });
    },
    ...options,
  });
}

export function useUpdateChannel(
  options?: UseMutationOptions<
    Channel,
    Error,
    { channelId: string; payload: UpdateChannelPayload; token: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ channelId, payload, token }) =>
      api.updateChannel(channelId, payload, token),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.channels.detail(variables.channelId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.channels.myChannels });
    },
    ...options,
  });
}

export function useDeleteChannel(
  options?: UseMutationOptions<{ success: boolean }, Error, { channelId: string; token: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ channelId, token }) => api.deleteChannel(channelId, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.channels.myChannels });
    },
    ...options,
  });
}

/**
 * Subscriptions Hooks
 */

export function useSubscriptionStatus(
  channelId: string,
  token: string,
  options?: UseQueryOptions<SubscriptionStatus>
) {
  return useQuery({
    queryKey: queryKeys.subscriptions.status(channelId),
    queryFn: () => api.getSubscriptionStatus(channelId, token),
    enabled: !!channelId && !!token,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...options,
  });
}

export function useMySubscriptions(
  token: string,
  options?: {
    page?: number;
    limit?: number;
  },
  queryOptions?: UseQueryOptions<SubscriptionsListResponse>
) {
  return useQuery({
    queryKey: queryKeys.subscriptions.myList(options?.page, options?.limit),
    queryFn: () => api.getMySubscriptions(token, options),
    enabled: !!token,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...queryOptions,
  });
}

export function useSubscribeChannel(
  options?: UseMutationOptions<SubscriptionStatus, Error, { channelId: string; token: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ channelId, token }) => api.subscribeChannel(channelId, token),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.subscriptions.status(variables.channelId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.myList() });
    },
    ...options,
  });
}

export function useUnsubscribeChannel(
  options?: UseMutationOptions<SubscriptionStatus, Error, { channelId: string; token: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ channelId, token }) => api.unsubscribeChannel(channelId, token),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.subscriptions.status(variables.channelId),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.subscriptions.myList() });
    },
    ...options,
  });
}

/**
 * Playlists Hooks
 */

export function usePlaylist(
  playlistId: string,
  options?: UseQueryOptions<Playlist>
) {
  return useQuery({
    queryKey: queryKeys.playlists.detail(playlistId),
    queryFn: () => api.getPlaylist(playlistId),
    enabled: !!playlistId,
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  });
}

export function usePlaylistVideos(
  playlistId: string,
  options?: {
    page?: number;
    limit?: number;
    search?: string;
  },
  queryOptions?: UseQueryOptions<PlaylistVideosResponse>
) {
  return useQuery({
    queryKey: queryKeys.playlists.videos(playlistId, options?.page, options?.limit),
    queryFn: () => api.getPlaylistVideos(playlistId, options),
    enabled: !!playlistId,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...queryOptions,
  });
}

export function useCreatePlaylist(
  options?: UseMutationOptions<
    Playlist,
    Error,
    { channelId: string; payload: CreatePlaylistPayload; token: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ channelId, payload, token }) =>
      api.createPlaylist(channelId, payload, token),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.channels.playlists(variables.channelId),
      });
    },
    ...options,
  });
}

export function useUpdatePlaylist(
  options?: UseMutationOptions<
    Playlist,
    Error,
    { playlistId: string; payload: UpdatePlaylistPayload; token: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ playlistId, payload, token }) =>
      api.updatePlaylist(playlistId, payload, token),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.playlists.detail(variables.playlistId),
      });
    },
    ...options,
  });
}

export function useDeletePlaylist(
  options?: UseMutationOptions<{ success: boolean }, Error, { playlistId: string; token: string }>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ playlistId, token }) => api.deletePlaylist(playlistId, token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.playlists.all });
    },
    ...options,
  });
}

export function useAddVideoToPlaylist(
  options?: UseMutationOptions<
    Record<string, unknown>,
    Error,
    { playlistId: string; videoId: string; token: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ playlistId, videoId, token }) =>
      api.addVideoToPlaylist(playlistId, videoId, token),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.playlists.videos(variables.playlistId),
      });
    },
    ...options,
  });
}

export function useRemoveVideoFromPlaylist(
  options?: UseMutationOptions<
    Record<string, unknown>,
    Error,
    { playlistId: string; videoId: string; token: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ playlistId, videoId, token }) =>
      api.removeVideoFromPlaylist(playlistId, videoId, token),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.playlists.videos(variables.playlistId),
      });
    },
    ...options,
  });
}

/**
 * AI Hooks
 */

export function useTranscript(
  videoId: string,
  options?: {
    language?: string;
    token?: string;
    guestSessionToken?: string;
  },
  queryOptions?: UseQueryOptions<TranscriptResponse>
) {
  return useQuery({
    queryKey: queryKeys.ai.transcript(videoId, options?.language),
    queryFn: () =>
      api.getTranscript(videoId, options?.language, options?.token, options?.guestSessionToken),
    enabled: !!videoId,
    staleTime: 1000 * 60 * 30, // 30 minutes
    ...queryOptions,
  });
}

export function useSummary(
  videoId: string,
  options?: {
    language?: string;
    token?: string;
    guestSessionToken?: string;
  },
  queryOptions?: UseQueryOptions<SummaryResponse>
) {
  return useQuery({
    queryKey: queryKeys.ai.summary(videoId, options?.language),
    queryFn: () =>
      api.getSummary(videoId, options?.language, options?.token, options?.guestSessionToken),
    enabled: !!videoId,
    staleTime: 1000 * 60 * 30, // 30 minutes
    ...queryOptions,
  });
}

export function useAskVideo(
  options?: UseMutationOptions<
    AskResponse,
    Error,
    {
      videoId: string;
      question: string;
      sessionId?: string | null;
      token?: string;
      guestSessionToken?: string;
    }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vars) => {
      const { videoId, question, sessionId, token, guestSessionToken } = vars;
      return api.askVideo(videoId, { question, sessionId }, token, guestSessionToken);
    },
    onSuccess: (data) => {
      if (data.sessionId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.ai.chatSessions.messages(data.sessionId),
        });
      }
    },
    ...options,
  });
}

export function useAiChatSession(
  sessionId: string,
  options?: {
    token?: string;
    guestSessionToken?: string;
  },
  queryOptions?: UseQueryOptions<AiChatSession>
) {
  return useQuery({
    queryKey: queryKeys.ai.chatSessions.detail(sessionId),
    queryFn: () =>
      api.getAiChatSession(sessionId, options?.token, options?.guestSessionToken),
    enabled: !!sessionId,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...queryOptions,
  });
}

export function useAiSessionMessages(
  sessionId: string,
  options?: {
    token?: string;
    guestSessionToken?: string;
  },
  queryOptions?: UseQueryOptions<AiSessionMessagesResponse>
) {
  return useQuery({
    queryKey: queryKeys.ai.chatSessions.messages(sessionId),
    queryFn: () =>
      api.getAiSessionMessages(sessionId, options?.token, options?.guestSessionToken),
    enabled: !!sessionId,
    staleTime: 1000 * 60 * 1, // 1 minute
    ...queryOptions,
  });
}

export function useSendAiMessage(
  options?: UseMutationOptions<
    AskResponse,
    Error,
    {
      sessionId: string;
      content: string;
      token?: string;
      guestSessionToken?: string;
    }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vars) => {
      const { sessionId, content, token, guestSessionToken } = vars;
      return api.sendAiMessage(sessionId, { content }, token, guestSessionToken);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.ai.chatSessions.messages(variables.sessionId),
      });
    },
    ...options,
  });
}

export function useDeleteAiSession(
  options?: UseMutationOptions<
    { success: boolean },
    Error,
    { sessionId: string; token?: string }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vars) => {
      const { sessionId, token } = vars;
      return api.deleteAiChatSession(sessionId, token);
    },
    onSuccess: (_, variables) => {
      queryClient.removeQueries({
        queryKey: queryKeys.ai.chatSessions.detail(variables.sessionId),
      });
      queryClient.removeQueries({
        queryKey: queryKeys.ai.chatSessions.messages(variables.sessionId),
      });
    },
    ...options,
  });
}
