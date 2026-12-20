import { CircleHelp, Mail, Monitor, Smartphone } from 'lucide-react';
import { BarList } from '@/components/avara/BarList';
import { DataTable, type DataColumn } from '@/components/avara/DataTable';
import { MeterCell } from '@/components/avara/MeterCell';
import { Panel } from '@/components/avara/Panel';
import { EmptyState } from '@/components/EmptyState';
import type { AnalyticsEngagementResponse } from '@/types';

const DEVICE_ICONS: Record<string, typeof Mail> = { Mobile: Smartphone, Desktop: Monitor };

type Country = AnalyticsEngagementResponse['geography']['data'][number] & { id: string };

function countryColumns(rows: Country[]): DataColumn<Country>[] {
  const max = Math.max(0, ...rows.map((row) => row.events));
  return [
    { key: 'country', header: 'Country', cell: (row) => <span className="font-medium">{row.country}</span> },
    { key: 'events', header: 'Opens and clicks', cell: (row) => <MeterCell value={row.events} max={max} /> },
    { key: 'share', header: 'Share', className: 'text-right tabular-nums', cell: (row) => `${row.pct}%` },
  ];
}

/** Who the emails reached: their mail provider, their device and their country. */
export function AudienceBreakdown({ data }: { data: AnalyticsEngagementResponse }) {
  const countries = data.geography.data.map((row) => ({ ...row, id: row.code }));
  const bars = (items: { name: string; value: number }[], icon: (name: string) => typeof Mail) =>
    items.map(({ name, value }) => ({ key: name, label: name, percent: value, icon: icon(name) }));

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        <Panel title="Email providers">
          {data.providers.length === 0 ? (
            <EmptyState art="activity" size="compact" className="my-auto" title="Nothing sent in this period" />
          ) : (
            <div className="px-4 pb-5">
              <BarList items={bars(data.providers, () => Mail)} />
            </div>
          )}
        </Panel>
        <Panel title="Devices">
          {data.devices.length === 0 ? (
            <EmptyState art="activity" size="compact" className="my-auto" title="No opens in this period" />
          ) : (
            <div className="px-4 pb-5">
              <BarList items={bars(data.devices, (name) => DEVICE_ICONS[name] ?? CircleHelp)} />
            </div>
          )}
        </Panel>
      </div>
      <Panel title="Countries">
        {countries.length === 0 ? (
          <EmptyState art="activity" size="compact" className="my-auto" title="No locations in this period" />
        ) : (
          <div className="pb-4">
            <DataTable columns={countryColumns(countries)} rows={countries} />
          </div>
        )}
      </Panel>
    </>
  );
}
