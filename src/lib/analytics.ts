import type { Metric } from '@/components/avara/MetricCard';
import type { AnalyticsApiUsageResponse } from '@/lib/api/analytics';
import type { AnalyticsDomainRow, AnalyticsEngagementResponse, AnalyticsSummary, AnalyticsTemplateRow } from '@/types';

const count = (n: number) => n.toLocaleString();
const rate = (value: number | null) => (value === null ? '—' : `${+value.toFixed(value >= 10 ? 1 : 2)}%`);
const share = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : null);

/** A rate with the counts behind it. A dash when nothing was sent: 0% would read as "all failed". */
function rateMetric(key: string, label: string, part: number, sent: number, verb: string): Metric {
  if (sent === 0) return { key, label, value: '—', note: 'Nothing sent' };
  return { key, label, value: rate(share(part, sent)), note: `${count(part)} of ${count(sent)} ${verb}` };
}

const delivery = (s: AnalyticsSummary) => rateMetric('delivery', 'Delivery rate', s.delivered, s.total_sent, 'delivered');
const bounces = (s: AnalyticsSummary) => rateMetric('bounce', 'Bounce rate', s.bounced, s.total_sent, 'bounced');

export const overviewMetrics = (s: AnalyticsSummary): Metric[] => [
  delivery(s),
  rateMetric('open', 'Open rate', s.opens, s.total_sent, 'opened'),
  rateMetric('click', 'Click rate', s.clicks, s.total_sent, 'clicked'),
  bounces(s),
];

export const deliveryMetrics = (s: AnalyticsSummary): Metric[] => [
  { key: 'sent', label: 'Emails sent', value: count(s.total_sent), note: `${count(s.total_sent - s.delivered - s.bounced)} failed` },
  delivery(s),
  bounces(s),
  { key: 'complaint', label: 'Spam complaints', value: rate(s.complaint_rate), note: s.complaint_rate === null ? 'Nothing sent' : 'Keep this under 0.1%' },
];

export const engagementMetrics = ({ summary: s }: AnalyticsEngagementResponse): Metric[] => [
  { key: 'open', label: 'Open rate', value: rate(s.open_rate), note: s.opens > 0 ? `${count(s.opens)} emails opened` : 'No opens yet' },
  { key: 'click', label: 'Click rate', value: rate(s.click_rate), note: s.clicks > 0 ? `${count(s.clicks)} emails clicked` : 'No clicks yet' },
  { key: 'opens', label: 'Total opens', value: count(s.total_open_events), note: 'Counts repeat opens' },
  { key: 'clicks', label: 'Total clicks', value: count(s.total_click_events), note: 'Counts repeat clicks' },
];

/** The row with the highest value, skipping rows without one. */
function best<T>(rows: T[], value: (row: T) => number | null): T | undefined {
  return rows.filter((row) => value(row) !== null).sort((a, b) => value(b)! - value(a)!)[0];
}

const sum = <T>(rows: T[], value: (row: T) => number) => rows.reduce((total, row) => total + value(row), 0);

export function domainMetrics(rows: AnalyticsDomainRow[]): Metric[] {
  const sent = sum(rows, (row) => row.sent);
  const worst = best(rows, (row) => row.bounce_rate);
  return [
    { key: 'domains', label: 'Sending domains', value: count(rows.length), note: 'Used in this period' },
    { key: 'sent', label: 'Emails sent', value: count(sent), note: 'From all domains' },
    rateMetric('delivery', 'Delivery rate', sum(rows, (row) => row.delivered), sent, 'delivered'),
    { key: 'bounce', label: 'Highest bounce rate', value: rate(worst?.bounce_rate ?? null), note: worst?.bounce_rate ? worst.domain : 'No bounces' },
  ];
}

export function templateMetrics(rows: AnalyticsTemplateRow[]): Metric[] {
  const opened = best(rows, (row) => row.open_rate);
  const clicked = best(rows, (row) => row.click_rate);
  return [
    { key: 'templates', label: 'Templates used', value: count(rows.length), note: 'In this period' },
    { key: 'sent', label: 'Emails sent', value: count(sum(rows, (row) => row.sent)), note: 'With a template' },
    { key: 'open', label: 'Best open rate', value: rate(opened?.open_rate ?? null), note: opened?.name ?? 'No opens yet' },
    { key: 'click', label: 'Best click rate', value: rate(clicked?.click_rate ?? null), note: clicked?.name ?? 'No clicks yet' },
  ];
}

const ms = (value: number | null) => (value === null ? '—' : `${count(value)} ms`);

export const apiMetrics = ({ summary: s }: AnalyticsApiUsageResponse): Metric[] => [
  { key: 'requests', label: 'Requests', value: count(s.requests), note: 'Made with your API keys' },
  { key: 'errors', label: 'Error rate', value: rate(s.error_rate), note: `${count(s.client_errors + s.server_errors)} failed` },
  { key: 'typical', label: 'Typical response', value: ms(s.p50_ms), note: 'Half are faster' },
  { key: 'slow', label: 'Slow response', value: ms(s.p95_ms), note: '95% are faster' },
];
