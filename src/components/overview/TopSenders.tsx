import { DataTable, type DataColumn } from '@/components/avara/DataTable';
import { MeterCell } from '@/components/avara/MeterCell';
import { Panel } from '@/components/avara/Panel';
import { PillLink } from '@/components/avara/PillLink';
import { EmptyState } from '@/components/EmptyState';
import type { DashboardTopDomain, DashboardTopTemplate } from '@/types';

interface Row {
  id: string;
  name: string;
  sent: number;
  rate: number | null;
}

const domainRow = (d: DashboardTopDomain): Row => ({ id: d.domain, name: d.domain, sent: d.sent, rate: d.delivered });
const templateRow = (t: DashboardTopTemplate): Row => ({ id: t.id, name: t.name, sent: t.sent, rate: t.open });

function columnsFor(nameHeader: string, rateHeader: string, rows: Row[]): DataColumn<Row>[] {
  const max = Math.max(0, ...rows.map((row) => row.sent));
  return [
    { key: 'name', header: nameHeader, cell: (row) => <span className="block max-w-[36vw] truncate font-medium sm:max-w-[220px]">{row.name}</span> },
    { key: 'sent', header: 'Sent', className: 'sm:w-[40%]', cell: (row) => <MeterCell value={row.sent} max={max} /> },
    { key: 'rate', header: rateHeader, className: 'text-right tabular-nums', cell: (row) => (row.rate === null ? '—' : `${row.rate}%`) },
  ];
}

/** The domains and templates that sent the most, side by side. */
export function TopSenders({ domains, templates }: { domains: DashboardTopDomain[]; templates: DashboardTopTemplate[] }) {
  const domainRows = domains.map(domainRow);
  const templateRows = templates.map(templateRow);

  return (
    <>
      <Panel title="Top domains" action={<PillLink small to="/dashboard/domains">View all</PillLink>}>
        {domainRows.length === 0 ? (
          <EmptyState art="domain" size="compact" className="my-auto" title="No domain has sent yet" />
        ) : (
          <div className="pb-4">
            <DataTable columns={columnsFor('Domain', 'Delivered', domainRows)} rows={domainRows} />
          </div>
        )}
      </Panel>
      <Panel title="Top templates" action={<PillLink small to="/dashboard/templates">View all</PillLink>}>
        {templateRows.length === 0 ? (
          <EmptyState art="pages" size="compact" className="my-auto" title="No template has been used yet" />
        ) : (
          <div className="pb-4">
            <DataTable columns={columnsFor('Template', 'Opened', templateRows)} rows={templateRows} />
          </div>
        )}
      </Panel>
    </>
  );
}
