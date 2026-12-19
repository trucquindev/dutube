import type { WatchHistoryItem } from '../../../lib/api/interactions';

export function watchResumePosition(history: WatchHistoryItem | null | undefined, explicit?: number): number | undefined {
  if (explicit !== undefined) return explicit;
  if (!history || Number(history.progress) >= 0.95) return undefined;
  return history.watchDuration > 0 ? history.watchDuration : undefined;
}

export function shouldSaveWatchProgress(position: number, previous: number, lastSent: number, now: number, force: boolean): boolean {
  if (position < 0 || !Number.isFinite(position)) return false;
  if (force) return Math.floor(position) !== Math.floor(previous) || lastSent === 0;
  return lastSent === 0 || (now - lastSent >= 5000 && Math.floor(position) !== Math.floor(previous));
}
