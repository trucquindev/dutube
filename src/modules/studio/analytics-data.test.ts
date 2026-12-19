import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyticsChart, analyticsTotal } from './analytics-data';

test('analytics chart normalizes daily metrics and keeps empty series safe', () => {
  const series = [{ date: '2026-01-01', views: 2, likes: 1, comments: 0 }, { date: '2026-01-02', views: 4, likes: 0, comments: 2 }];
  assert.equal(analyticsTotal(series, 'views'), 6);
  assert.equal(analyticsChart(series, 'views').max, 4);
  assert.deepEqual(analyticsChart(series, 'views').points, [{ x: 0, y: 55 }, { x: 100, y: 10 }]);
  assert.deepEqual(analyticsChart([], 'views').points, []);
});
