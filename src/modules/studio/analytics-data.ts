import type { AnalyticsPoint, AnalyticsMetric } from '../../lib/api/analytics';

export function analyticsChart(series: AnalyticsPoint[], metric: AnalyticsMetric) {
  const max = Math.max(1, ...series.map(point => point[metric]));
  const points = series.map((point, index) => ({ x: series.length === 1 ? 0 : index / (series.length - 1) * 100, y: 100 - point[metric] / max * 90 }));
  return { max, points, line: points.map(point => `${point.x},${point.y}`).join(' ') };
}

export function analyticsTotal(series: AnalyticsPoint[], metric: AnalyticsMetric) {
  return series.reduce((total, point) => total + point[metric], 0);
}
