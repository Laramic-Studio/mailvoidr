import { DataTable, type DataColumn } from '@/components/avara/DataTable';
import { MeterCell } from '@/components/avara/MeterCell';
import { Panel } from '@/components/avara/Panel';
import { EmptyState } from '@/components/EmptyState';
import type { AnalyticsDomainRow, AnalyticsTemplateRow } from '@/types';

const percent = (value: number | null) => (value === null ? '—' : `${value}%`);
const RIGHT = 'text-right tabular-nums';

function columnsFor<T extends { sent: number }>(rows: T[], header: string, name: (row: T) => string, rates: [string, (row: T) => number | null][]): DataColumn<T>[] {
  const max = Math.max(0, ...rows.map((row) => row.sent));
  return [
    // Takes what the numbers leave, and shortens long names instead of widening the table.
    { key: 'name', header, className: 'w-1/2 max-w-0', cell: (row) => <span title={name(row)} className="block truncate font-medium">{name(row)}</span> },
    { key: 'sent', header: 'Sent', cell: (row) => <MeterCell value={row.sent} max={max} /> },
    ...rates.map(([label, value]) => ({ key: label, header: label, className: RIGHT, cell: (row: T) => percent(value(row)) })),
  ];
}

/** Each domain that sent, busiest first. `limit` shows only the top ones. */
export function DomainTable({ rows, limit, className }: { rows: AnalyticsDomainRow[]; limit?: number; className?: string }) {
  const shown = rows.slice(0, limit).map((row) => ({ ...row, id: row.domain }));
  return (
    <Panel title={limit ? 'Top domains' : 'Domains'} description={!limit && rows.length > 0 ? `${rows.length.toLocaleString()} ${rows.length === 1 ? 'domain' : 'domains'} used` : undefined} className={className}>
      {shown.length === 0 ? (
        <EmptyState art="domain" size="compact" className="my-auto" title="No domain sent in this period" />
      ) : (
        <div className="pb-4">
          <DataTable columns={columnsFor(shown, 'Domain', (row) => row.domain, [['Delivered', (row) => row.delivered_rate], ['Bounced', (row) => row.bounce_rate]])} rows={shown} />
        </div>
      )}
    </Panel>
  );
}

/** Each template that was used, busiest first. `limit` shows only the top ones. */
export function TemplateTable({ rows, limit }: { rows: AnalyticsTemplateRow[]; limit?: number }) {
  const shown = rows.slice(0, limit);
  return (
    <Panel title={limit ? 'Top templates' : 'Templates'}>
      {shown.length === 0 ? (
        <EmptyState art="pages" size="compact" className="my-auto" title="No template used in this period" />
      ) : (
        <div className="pb-4">
          <DataTable columns={columnsFor(shown, 'Template', (row) => row.name, [['Opened', (row) => row.open_rate], ['Clicked', (row) => row.click_rate]])} rows={shown} />
        </div>
      )}
    </Panel>
  );
}
