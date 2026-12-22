import { useMemo } from 'react';
import { Panel } from '@/components/avara/Panel';
import { TrendChart } from '@/components/avara/TrendChart';
import { EmptyState } from '@/components/EmptyState';
import { OUTCOME_COLORS, OUTCOME_LINES } from '@/components/overview/outcomes';
import { chartPoints, periodWords } from '@/lib/overview';
import type { AnalyticsOverviewResponse, AnalyticsVolumePoint } from '@/types';

const percent = (point: AnalyticsVolumePoint) => Math.round((point.delivered / point.sent) * 1000) / 10;

const rows = (point: AnalyticsVolumePoint & { rate: number | null }) => [
  { label: 'Sent', value: point.sent.toLocaleString(), dot: 'bg-foreground' },
  { label: 'Delivered', value: point.rate === null ? '0' : `${point.delivered.toLocaleString()} (${point.rate}%)`, dot: OUTCOME_COLORS.delivered },
];

// The rate chart draws one line; the count chart also draws Delivered under Sent.
const DELIVERED = [{ key: 'delivered' as const, color: OUTCOME_LINES.delivered }];

/** How many emails went out, or with `rate`, the share of them that arrived. */
export function SentChart({ data, rate, className }: { data: AnalyticsOverviewResponse; rate?: boolean; className?: string }) {
  const { during } = periodWords(data);
  // A day without emails has no delivery rate, so it is left out of the line.
  const points = useMemo(
    () => chartPoints(data.volume_chart, data.period).map((point) => ({ ...point, rate: point.sent > 0 ? percent(point) : null })),
    [data.volume_chart, data.period],
  );
  const { total_sent: sent, delivery_rate: delivered } = data.summary;
  const summary = rate ? `${delivered}% delivered ${during}` : `${sent.toLocaleString()} sent ${during}`;

  return (
    <Panel title={rate ? 'Delivery rate' : 'Emails sent'} description={sent > 0 ? summary : undefined} className={className}>
      {sent === 0 ? (
        <EmptyState art="chart" size="compact" className="my-auto" title={`Nothing sent ${during}`} />
      ) : (
        <div className="h-72 px-3 pb-5">
          <TrendChart points={points} dataKey={rate ? 'rate' : 'sent'} percent={rate} lines={rate ? undefined : DELIVERED} tooltipRows={rows} summary={summary} />
        </div>
      )}
    </Panel>
  );
}
