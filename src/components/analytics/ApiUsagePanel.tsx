import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState } from '@/components/EmptyState';
import type { AnalyticsApiUsageResponse } from '@/lib/api/analytics';

const tooltipStyle = {
  background: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 4,
  fontSize: 11,
  fontFamily: 'Geist Mono',
  padding: '6px 10px',
};

function statusTone(status: number): string {
  if (status >= 500) return 'text-destructive';
  if (status >= 400) return 'text-amber-600 dark:text-amber-400';
  return 'text-primary';
}

export function ApiUsagePanel({ data }: { data: AnalyticsApiUsageResponse }) {
  if (data.summary.requests === 0) {
    return (
      <div className="border border-border bg-card">
        <EmptyState
          size="compact"
          testId="analytics-api-empty"
          title="No API requests in this period"
          description="Requests made with your API keys show up here: volume, errors, and response times."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="analytics-api-panel">
      <div className="border border-border bg-card p-5">
        <h3 className="text-sm font-medium">Requests and errors</h3>
        <div className="mt-4 h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.chart}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="requests" name="Requests" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
              <Bar dataKey="errors" name="Errors" fill="hsl(var(--destructive))" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="border border-border bg-card lg:col-span-2">
          <div className="border-b border-border p-4">
            <h3 className="text-sm font-medium">Endpoints</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="p-3 font-normal">Endpoint</th>
                  <th className="p-3 text-right font-normal">Requests</th>
                  <th className="p-3 text-right font-normal">Errors</th>
                  <th className="p-3 text-right font-normal">Avg time</th>
                </tr>
              </thead>
              <tbody>
                {data.endpoints.map((row) => (
                  <tr key={`${row.method} ${row.endpoint}`} className="border-b border-border last:border-0">
                    <td className="p-3 font-mono">
                      <span className="text-muted-foreground">{row.method}</span> {row.endpoint}
                    </td>
                    <td className="p-3 text-right">{row.requests.toLocaleString()}</td>
                    <td className="p-3 text-right">{row.errors.toLocaleString()}</td>
                    <td className="p-3 text-right">{row.avg_ms == null ? '—' : `${row.avg_ms} ms`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="border border-border bg-card">
          <div className="border-b border-border p-4">
            <h3 className="text-sm font-medium">Status codes</h3>
          </div>
          <ul className="divide-y divide-border text-[12.5px]">
            {data.statuses.map((row) => (
              <li key={row.status} className="flex items-center justify-between p-3">
                <span className={`font-mono ${statusTone(row.status)}`}>{row.status}</span>
                <span>{row.requests.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
