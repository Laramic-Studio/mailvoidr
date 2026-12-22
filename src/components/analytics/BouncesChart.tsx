import { useMemo } from 'react';
import { ChartKey } from '@/components/avara/ChartKey';
import { Panel } from '@/components/avara/Panel';
import { StackedBars } from '@/components/avara/StackedBars';
import { EmptyState } from '@/components/EmptyState';
import { OUTCOME_COLORS } from '@/components/overview/outcomes';
import { chartPoints, periodWords } from '@/lib/overview';
import type { AnalyticsOverviewResponse, AnalyticsVolumePoint } from '@/types';

const PARTS = [
  { key: 'bounced' as const, color: { light: '#d97706', dark: '#f59e0b' } },
  { key: 'failed' as const, color: { light: '#be123c', dark: '#e11d48' } },
];

const rows = (point: AnalyticsVolumePoint) => [
  { label: 'Bounced', value: point.bounced.toLocaleString(), dot: OUTCOME_COLORS.bounced },
  { label: 'Failed', value: point.failed.toLocaleString(), dot: OUTCOME_COLORS.failed },
];

/** Emails that did not arrive: turned away by the recipient's server, or never sent. */
export function BouncesChart({ data, className }: { data: AnalyticsOverviewResponse; className?: string }) {
  const { during } = periodWords(data);
  const points = useMemo(() => chartPoints(data.volume_chart, data.period), [data.volume_chart, data.period]);
  const total = points.reduce((sum, point) => sum + point.bounced + point.failed, 0);
  const none = total === 0;
  const summary = `${total.toLocaleString()} did not arrive ${during}`;

  return (
    <Panel
      title="Bounced and failed"
      description={none ? undefined : summary}
      className={className}
      action={none ? undefined : <ChartKey items={[{ label: 'Bounced', dot: OUTCOME_COLORS.bounced }, { label: 'Failed', dot: OUTCOME_COLORS.failed }]} />}
    >
      {none ? (
        <EmptyState art="activity" size="compact" className="my-auto" title={`No bounces or failures ${during}`} />
      ) : (
        <div className="h-72 px-3 pb-5">
          <StackedBars points={points} parts={PARTS} tooltipRows={rows} summary={summary} />
        </div>
      )}
    </Panel>
  );
}
