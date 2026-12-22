import { useMemo } from 'react';
import { ChartKey } from '@/components/avara/ChartKey';
import { DataTable, type DataColumn } from '@/components/avara/DataTable';
import { MeterCell } from '@/components/avara/MeterCell';
import { Panel } from '@/components/avara/Panel';
import { StackedBars } from '@/components/avara/StackedBars';
import { TRAY } from '@/components/avara/styles';
import { EmptyState } from '@/components/EmptyState';
import type { AnalyticsApiUsageResponse } from '@/lib/api/analytics';
import { chartPoints, periodWords } from '@/lib/overview';
import { cn } from '@/lib/utils';

const WORKED = { label: 'Worked', dot: 'bg-primary' };
const FAILED = { label: 'Failed', dot: 'bg-rose-700 dark:bg-rose-600' };
const PARTS = [
  { key: 'worked' as const, color: { light: 'hsl(var(--primary))' } },
  { key: 'errors' as const, color: { light: '#be123c', dark: '#e11d48' } },
];
const RIGHT = 'text-right tabular-nums';

type Endpoint = AnalyticsApiUsageResponse['endpoints'][number] & { id: string };
type Status = AnalyticsApiUsageResponse['statuses'][number] & { id: string };

const rows = (point: { worked: number; errors: number }) => [
  { ...WORKED, value: point.worked.toLocaleString() },
  { ...FAILED, value: point.errors.toLocaleString() },
];

const endpointColumns: DataColumn<Endpoint>[] = [
  { key: 'endpoint', header: 'Endpoint', cell: (row) => <span className="block max-w-[40vw] truncate sm:max-w-[320px]"><span className="text-muted-foreground">{row.method}</span> {row.endpoint}</span> },
  { key: 'requests', header: 'Requests', className: RIGHT, cell: (row) => row.requests.toLocaleString() },
  { key: 'errors', header: 'Failed', className: RIGHT, cell: (row) => row.errors.toLocaleString() },
  { key: 'time', header: 'Average time', className: cn(RIGHT, 'hidden sm:table-cell'), cell: (row) => (row.avg_ms === null ? '—' : `${row.avg_ms.toLocaleString()} ms`) },
];

const statusDot = (status: number) => (status >= 500 ? 'bg-rose-700 dark:bg-rose-600' : status >= 400 ? 'bg-amber-600 dark:bg-amber-500' : 'bg-primary');

function statusColumns(items: Status[]): DataColumn<Status>[] {
  const max = Math.max(0, ...items.map((item) => item.requests));
  return [
    { key: 'status', header: 'Status', cell: (row) => <span className="flex items-center gap-2 font-medium tabular-nums"><span aria-hidden className={cn('h-2 w-2 rounded-full', statusDot(row.status))} />{row.status}</span> },
    { key: 'requests', header: 'Requests', cell: (row) => <MeterCell value={row.requests} max={max} /> },
  ];
}

export function ApiUsagePanel({ data }: { data: AnalyticsApiUsageResponse }) {
  const { during } = periodWords(data);
  const points = useMemo(
    () => chartPoints(data.chart, data.period).map((point) => ({ ...point, worked: point.requests - point.errors })),
    [data.chart, data.period],
  );
  const endpoints = data.endpoints.map((row) => ({ ...row, id: `${row.method} ${row.endpoint}` }));
  const statuses = data.statuses.map((row) => ({ ...row, id: String(row.status) }));

  if (data.summary.requests === 0) {
    return (
      <div className={TRAY}>
        <EmptyState art="chart" testId="analytics-api-empty" title={`No API requests ${during}`} description="Requests made with your API keys show up here." />
      </div>
    );
  }

  return (
    <div data-testid="analytics-api-panel" className="space-y-4 lg:space-y-5">
      <Panel title="Requests" action={<ChartKey items={[WORKED, FAILED]} />}>
        <div className="h-72 px-3 pb-5">
          <StackedBars points={points} parts={PARTS} tooltipRows={rows} summary={`API requests ${during}`} />
        </div>
      </Panel>
      <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
        <Panel title="Endpoints" className="lg:col-span-2">
          <div className="pb-4">
            <DataTable columns={endpointColumns} rows={endpoints} />
          </div>
        </Panel>
        <Panel title="Status codes">
          <div className="pb-4">
            <DataTable columns={statusColumns(statuses)} rows={statuses} />
          </div>
        </Panel>
      </div>
    </div>
  );
}
