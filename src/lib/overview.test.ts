import { describe, expect, it } from 'vitest';
import { chartPoints, overviewMetrics, periodWords } from './overview';
import type { DashboardOverviewResponse, DashboardStat } from '@/types';

const stat = (over: Partial<DashboardStat>): DashboardStat => ({
  key: 'sent', label: 'Emails sent', value: '10', delta: null, trend: 'up', series: [0, 1], ...over,
});
const metric = (over: Partial<DashboardStat>, total = 10) =>
  overviewMetrics({ period: '7d', stats: [stat(over)], chart: { summary: { total_sent: total, delivery_rate: 0 }, series: [] } } as unknown as DashboardOverviewResponse)[0];

describe('overviewMetrics', () => {
  it('marks a rising bounce rate as bad', () => {
    expect(metric({ key: 'bounce', delta: '+1,250.0%', trend: 'down' }).change).toEqual({ text: '1,250.0%', rising: true, good: false });
  });

  it('shows no arrow when nothing changed', () => {
    const same = metric({ key: 'bounce', delta: '+0.0%', trend: 'down' });
    expect(same.change).toBeUndefined();
    expect(same.note).toBe('Same as the previous 7 days');
  });

  it('does not show a 0% rate when nothing was sent', () => {
    expect(metric({ key: 'delivery', value: '0.00%' }, 0).value).toBe('—');
  });
});

describe('chartPoints', () => {
  const point = (start: Date, date = '') => ({
    date, start: start.toISOString(), sent: 1, delivered: 1, bounced: 0, failed: 0, delivery_rate: 100, bounce_rate: 0,
  });
  const dayLabel = (d: Date) => d.toLocaleDateString([], { day: 'numeric', month: 'short' });

  it('keeps the calendar days of a quick period', () => {
    const series = [point(new Date('2026-12-18T23:00:00Z'), '12-19'), point(new Date('2026-12-19T23:00:00Z'), '12-20')];
    expect(chartPoints(series, '7d').map((p) => p.label)).toEqual([dayLabel(new Date(2024, 11, 19)), dayLabel(new Date(2024, 11, 20))]);
  });

  it('names custom days in the reader’s own time zone', () => {
    const days = [new Date(2026, 11, 9), new Date(2026, 11, 10)];
    // The server names the first one after its own date, which can be the day before.
    expect(chartPoints([point(days[0], '12-08'), point(days[1], '12-09')], 'custom').map((p) => p.label)).toEqual(days.map(dayLabel));
  });

  it('shows hours in the reader’s own time zone', () => {
    const hours = [new Date(2026, 11, 20, 13), new Date(2026, 11, 20, 14)];
    const time = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    expect(chartPoints(hours.map((h) => point(h, '09:00')), '24h').map((p) => p.label)).toEqual(hours.map(time));
  });
});

describe('periodWords', () => {
  const custom = (from: Date, to: Date) => periodWords({ period: 'custom', range: { from: from.toISOString(), to: to.toISOString() } });

  it('describes one day', () => {
    expect(custom(new Date(2026, 11, 3), new Date(2026, 11, 3, 23, 59, 59)).before).toBe('the day before');
  });

  it('counts the days in a range', () => {
    expect(custom(new Date(2026, 11, 3), new Date(2026, 11, 10, 23, 59, 59)).before).toBe('previous 8 days');
  });
});
