import { useMemo } from 'react';
import { Panel } from '@/components/avara/Panel';
import { TrendChart } from '@/components/avara/TrendChart';
import { EmptyState } from '@/components/EmptyState';
import { chartPoints, periodWords } from '@/lib/overview';
import type { DashboardChartPoint, DashboardOverviewResponse } from '@/types';
import { OUTCOME_COLORS } from './outcomes';

const tooltipRows = (point: DashboardChartPoint) => [
  { label: 'Sent', value: point.sent.toLocaleString(), dot: 'bg-foreground/30' },
  { label: 'Delivered', value: point.delivered.toLocaleString(), dot: OUTCOME_COLORS.delivered },
  { label: 'Bounced', value: point.bounced.toLocaleString(), dot: OUTCOME_COLORS.bounced },
  { label: 'Failed', value: point.failed.toLocaleString(), dot: OUTCOME_COLORS.failed },
];

export function SendingActivity({ data, className }: { data: DashboardOverviewResponse; className?: string }) {
  const { chart, period } = data;
  const { during } = periodWords(data);
  const points = useMemo(() => chartPoints(chart.series, period), [chart.series, period]);
  const total = chart.summary.total_sent;
  const summary = `${total.toLocaleString()} sent ${during}`;

  return (
    <Panel title="Emails sent" description={total > 0 ? summary : undefined} className={className}>
      {total === 0 ? (
        <EmptyState
          art="chart"
          size="compact"
          className="my-auto"
          title={`Nothing sent ${during}`}
        />
      ) : (
        <div className="h-72 px-3 pb-5">
          <TrendChart points={points} dataKey="sent" tooltipRows={tooltipRows} summary={summary} />
        </div>
      )}
    </Panel>
  );
}
