'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addWatchLater, getWatchLaterStatus, removeWatchLater } from '@/lib/api/interactions';

export function useWatchLater(videoId: string, token?: string, enabled = true) {
  const client = useQueryClient();
  const status = useQuery({ queryKey: ['watch-later-status', videoId, token], queryFn: () => getWatchLaterStatus(videoId, token!), enabled: Boolean(token && enabled), retry: false });
  const toggle = useMutation({ mutationFn: async () => status.data?.saved ? removeWatchLater(videoId, token!) : addWatchLater(videoId, token!), onSuccess: result => { client.setQueryData(['watch-later-status', videoId, token], { videoId, saved: 'saved' in result ? result.saved : false }); void client.invalidateQueries({ queryKey: ['watch-later'] }); } });
  return { saved: status.data?.saved ?? false, pending: toggle.isPending, error: toggle.error?.message ?? status.error?.message, toggle: () => toggle.mutate() };
}
