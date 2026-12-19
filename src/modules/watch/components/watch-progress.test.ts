import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { WatchHistoryItem } from '../../../lib/api/interactions';
import { shouldSaveWatchProgress, watchResumePosition } from './watch-progress';

const history = (watchDuration: number, progress: number) => ({ watchDuration, progress } as WatchHistoryItem);

test('resumes saved position and honors explicit timestamps including zero', () => {
  assert.equal(watchResumePosition(history(63, 0.1)), 63);
  assert.equal(watchResumePosition(history(63, 0.1), 0), 0);
  assert.equal(watchResumePosition(history(63, 0.1), 10), 10);
  assert.equal(watchResumePosition(history(600, 1)), undefined);
  assert.equal(watchResumePosition(null), undefined);
});

test('saves exact positions on pause or pagehide without waiting for the interval', () => {
  assert.equal(shouldSaveWatchProgress(63, 60, 1000, 1500, true), true);
  assert.equal(shouldSaveWatchProgress(63, 60, 1000, 1500, false), false);
  assert.equal(shouldSaveWatchProgress(63, 60, 1000, 6000, false), true);
  assert.equal(shouldSaveWatchProgress(63, 63, 1000, 1500, true), false);
});
