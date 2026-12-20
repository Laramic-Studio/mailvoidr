import type { Metric } from '@/components/avara/MetricCard';
import { spanLabel } from '@/lib/date-range';
import type { DashboardOverviewResponse, DashboardPeriod, DashboardStat, ReportDates, ReportStep } from '@/types';

export const PERIOD_NAMES: Record<DashboardPeriod, string> = {
  '24h': '24 hours',
  '7d': '7 days',
  '30d': '30 days',
  '90d': '90 days',
};

const HOUR = 3_600_000;

/** How to say the dates in a sentence: "in the last 7 days", and what they are compared with. */
export function periodWords({ period, range }: ReportDates) {
  if (period !== 'custom') return { during: `in the last ${PERIOD_NAMES[period]}`, before: `previous ${PERIOD_NAMES[period]}` };
  const from = new Date(range.from);
  const to = new Date(range.to);
  const days = Math.ceil((to.getTime() - from.getTime()) / (24 * HOUR));
  return {
    during: from.toDateString() === to.toDateString() ? `on ${spanLabel({ from })}` : `from ${spanLabel({ from })} to ${spanLabel({ from: to })}`,
    before: days <= 1 ? 'the day before' : `previous ${days} days`,
  };
}

/** Hours and custom days start at an exact moment; the days of a quick period are calendar days set by the server. */
export function chartPoints<T extends ReportStep>(series: T[], period: ReportDates['period']): (T & { label: string })[] {
  const step = series.length > 1 ? Date.parse(series[1].start) - Date.parse(series[0].start) : HOUR;
  const hourly = step <= HOUR;

  return series.map((point) => {
    if (hourly) {
      return { ...point, label: new Date(point.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    }
    const [month, day] = point.date.split('-').map(Number);
    // The middle of the day, so a clock change never lands on the day before.
    // Any leap year works for a calendar day: only the day and month are shown.
    const date = period === 'custom' ? new Date(Date.parse(point.start) + 12 * HOUR) : new Date(2024, month - 1, day);
    return { ...point, label: date.toLocaleDateString([], { day: 'numeric', month: 'short' }) };
  });
}

function toMetric(stat: DashboardStat, before: string, nothingSent: boolean): Metric {
  const { key, label, value, delta, trend, series } = stat;
  if (key === 'domains') return { key, label, value, note: value === '0' ? 'None verified yet' : 'Ready to send from' };
  // A rate of 0% would read as "everything failed" when nothing was sent.
  if (nothingSent && key !== 'sent') return { key, label, value: '—', note: 'Nothing sent in this period' };

  const amount = delta ? parseFloat(delta.replace(/,/g, '')) : 0;
  const base = { key, label, value, series: series?.some((n) => n > 0) ? series : undefined };
  if (nothingSent && !delta) return { ...base, note: 'Nothing sent in this period' };
  if (amount === 0) return { ...base, note: `Same as ${before.startsWith('the ') ? '' : 'the '}${before}` };
  return {
    ...base,
    note: `vs ${before}`,
    change: { text: delta!.replace(/^[+-]/, ''), rising: amount > 0, good: trend === 'up' },
  };
}

export function overviewMetrics(data: DashboardOverviewResponse): Metric[] {
  const { before } = periodWords(data);
  return data.stats.map((stat) => toMetric(stat, before, data.chart.summary.total_sent === 0));
}
