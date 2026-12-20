import { useMemo } from 'react';
import { ChartKey } from '@/components/avara/ChartKey';
import { Panel } from '@/components/avara/Panel';
import { TrendChart } from '@/components/avara/TrendChart';
import { EmptyState } from '@/components/EmptyState';
import { chartPoints, periodWords } from '@/lib/overview';
import type { AnalyticsEngagementResponse } from '@/types';

const OPENS = { label: 'Opens', dot: 'bg-primary' };
const CLICKS = { label: 'Clicks', dot: 'bg-[hsl(var(--chart-2))]' };

const rows = (point: { opens: number; clicks: number }) => [
  { ...OPENS, value: point.opens.toLocaleString() },
  { ...CLICKS, value: point.clicks.toLocaleString() },
];

export function OpensChart({ data }: { data: AnalyticsEngagementResponse }) {
  const { during } = periodWords(data);
  const points = useMemo(() => chartPoints(data.engagement_chart, data.period), [data.engagement_chart, data.period]);

  return (
    <Panel title="Opens and clicks" action={data.available ? <ChartKey items={[OPENS, CLICKS]} /> : undefined}>
      {data.available ? (
        <div className="h-72 px-3 pb-5">
          <TrendChart points={points} dataKey="opens" second="clicks" tooltipRows={rows} summary={`Opens and clicks ${during}`} />
        </div>
      ) : (
        <EmptyState art="chart" size="compact" className="my-auto" title={`No opens or clicks ${during}`} description="Turn on open and click tracking when you send to see them here." />
      )}
    </Panel>
  );
}
