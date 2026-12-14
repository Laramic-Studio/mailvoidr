import { type ReactNode, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowUpRight,
  FileCode2,
  Globe,
  KeyRound,
  RefreshCw,
  Send,
  Sparkles,
  Users,
  Webhook,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { QueryErrorState } from '@/components/QueryErrorState';
import { EmptyState } from '@/components/EmptyState';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardOverview } from '@/hooks/useDashboard';
import type { DashboardPeriod } from '@/types';

const PERIODS: DashboardPeriod[] = ['24h', '7d', '30d', '90d'];

const ACTIVITY_ICONS = {
  domain: Globe,
  api: KeyRound,
  template: FileCode2,
  webhook: Webhook,
  team: Users,
  alert: AlertTriangle,
  billing: Sparkles,
};

const tooltipStyle = {
  background: 'hsl(var(--popover))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 4,
  fontSize: 11,
  fontFamily: 'Geist Mono',
  padding: '6px 10px',
};

function formatRelativeTime(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return date.toLocaleDateString();
}

function breakdownBarClass(tone: string): string {
  if (tone === 'primary') return 'bg-primary';
  if (tone === 'error') return 'bg-destructive';
  return 'bg-blue-500';
}

function OverviewSkeleton() {
  return (
    <div data-testid="overview-loading" aria-busy="true" aria-label="Loading overview">
      <div className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col gap-4 bg-card p-5">
            <Skeleton className="h-3 w-20" />
            <div className="flex items-end justify-between">
              <Skeleton className="h-7 w-24" />
              <Skeleton className="h-8 w-20" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="border border-border bg-card p-5 lg:col-span-2">
          <Skeleton className="h-4 w-36" />
          <Skeleton className="mt-2 h-3 w-52" />
          <Skeleton className="mt-6 h-56 w-full" />
        </div>
        <div className="space-y-5 border border-border bg-card p-5">
          <Skeleton className="h-4 w-32" />
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-1 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ViewAllLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="group/link inline-flex items-center gap-0.5 text-[12.5px] text-primary hover:underline"
    >
      {children}
      <ArrowUpRight className="h-3 w-3 transition-transform duration-200 group-hover/link:-translate-y-px group-hover/link:translate-x-px" />
    </Link>
  );
}

export default function DashboardOverview() {
  const [period, setPeriod] = useState<DashboardPeriod>('30d');
  const { data, isLoading, isError, error: loadError, refetch, isFetching } = useDashboardOverview(period);

  const chartSummary = useMemo(() => {
    if (!data) return '';
    const { total_sent, delivery_rate } = data.chart.summary;
    return `${total_sent.toLocaleString()} sent · ${delivery_rate.toFixed(1)}% delivery`;
  }, [data]);

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Dashboard"
        title="Overview"
        description="Real-time view of your sending, deliverability, and platform usage across all domains."
        actions={
          <>
            <button
              type="button"
              data-testid="overview-refresh"
              disabled={isFetching}
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-[13px] transition-colors hover:bg-accent disabled:opacity-60"
            >
              <RefreshCw className={`h-3 w-3 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/dashboard/send"
              data-testid="overview-send-btn"
              data-press
              className="group/send inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[13px] font-medium text-primary-foreground shadow-[inset_0_1px_0_hsl(0_0%_100%/0.18)] transition-[background-color,box-shadow] duration-200 hover:bg-primary/90 hover:shadow-[inset_0_1px_0_hsl(0_0%_100%/0.22),0_4px_14px_-4px_hsl(var(--primary)/0.5)]"
            >
              <Send className="h-3 w-3 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/send:-translate-y-px group-hover/send:translate-x-0.5" /> Send email
            </Link>
          </>
        }
      />

      {isLoading ? (
        <OverviewSkeleton />
      ) : isError || !data ? (
        <QueryErrorState framed error={loadError} subject="dashboard overview" onRetry={() => void refetch()} retrying={isFetching} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-4">
            {data.stats.map((stat, index) => (
              <StatCard
                key={stat.key}
                index={index}
                label={stat.label}
                value={stat.value}
                delta={stat.delta ?? undefined}
                trend={stat.trend}
                series={stat.series ?? undefined}
                testid={`overview-stat-${stat.key}`}
              />
            ))}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="border border-border bg-card lg:col-span-2">
              <div className="flex items-start justify-between border-b border-border p-5">
                <div>
                  <h3 className="text-base font-medium">Sending activity</h3>
                  <p className="mt-0.5 text-[12.5px] text-muted-foreground">
                    {period === '24h' ? 'Last 24 hours' : `Last ${period}`} · {chartSummary}
                  </p>
                </div>
                <div className="flex items-center gap-1 font-mono text-[11.5px]">
                  {PERIODS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      data-testid={`overview-period-${item}`}
                      aria-pressed={period === item}
                      onClick={() => setPeriod(item)}
                      className={`relative rounded px-2 py-1 transition-colors duration-150 ${
                        period === item
                          ? 'text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {period === item && (
                        <motion.span
                          layoutId="overview-period-pill"
                          className="absolute inset-0 rounded bg-accent"
                          transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                        />
                      )}
                      <span className="relative">{item}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="h-72 p-3">
                {data.chart.series.length === 0 ? (
                  <EmptyState
                    size="compact"
                    title="No sends in this period yet"
                    className="flex h-full flex-col justify-center"
                  />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.chart.series} margin={{ left: 12, right: 12, top: 12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="g-sent" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="date"
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        cursor={{ stroke: 'hsl(var(--muted-foreground))', strokeDasharray: '3 3', strokeOpacity: 0.5 }}
                      />
                      <Area
                        type="monotone"
                        animationDuration={900}
                        animationEasing="ease-out"
                        activeDot={{ r: 3.5, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                        dataKey="sent"
                        stroke="hsl(var(--primary))"
                        strokeWidth={1.5}
                        fill="url(#g-sent)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            <div className="border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border p-5">
                <h3 className="text-base font-medium">Delivery breakdown</h3>
                <span className="label-mono">{period}</span>
              </div>
              <div className="space-y-4 p-5">
                {data.delivery_breakdown.length === 0 ? (
                  <p className="text-[13px] text-muted-foreground">No delivery data yet.</p>
                ) : (
                  data.delivery_breakdown.map((item, index) => (
                    <div key={`${period}-${item.key}`}>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-muted-foreground">{item.label}</span>
                        <span className="font-mono tabular">{item.percent}%</span>
                      </div>
                      <div className="mt-1.5 h-1 overflow-hidden bg-muted">
                        <div
                          className={`grow-x h-full ${breakdownBarClass(item.tone)}`}
                          style={{
                            width: `${Math.min(item.percent, 100)}%`,
                            animationDelay: `${200 + index * 80}ms`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="border border-border bg-card lg:col-span-2">
              <div className="flex items-center justify-between border-b border-border p-5">
                <h3 className="text-base font-medium">Recent email logs</h3>
                <ViewAllLink to="/dashboard/logs">View all</ViewAllLink>
              </div>
              <div className="overflow-x-auto">
                {data.recent_sends.length === 0 ? (
                  <EmptyState
                    size="compact"
                    title="No outbound sends yet"
                    description="Your latest sends will show up here."
                  />
                ) : (
                  <table className="w-full text-[12.5px]">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="label-mono px-5 py-2 text-left">Time</th>
                        <th className="label-mono px-5 py-2 text-left">Recipient</th>
                        <th className="label-mono px-5 py-2 text-left">Template</th>
                        <th className="label-mono px-5 py-2 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recent_sends.map((entry, index) => (
                        <tr
                          key={entry.id}
                          className="stagger-item border-b border-border transition-colors duration-150 last:border-0 hover:bg-accent/30"
                          style={{ ['--i' as string]: index }}
                        >
                          <td className="px-5 py-2 font-mono text-muted-foreground">
                            {entry.created_at
                              ? new Date(entry.created_at).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : '—'}
                          </td>
                          <td className="px-5 py-2 font-mono">{entry.recipient ?? '—'}</td>
                          <td className="px-5 py-2 text-muted-foreground">{entry.template ?? '—'}</td>
                          <td className="px-5 py-2">
                            <StatusBadge status={entry.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            <div className="border border-border bg-card">
              <div className="border-b border-border p-5">
                <h3 className="text-base font-medium">Activity feed</h3>
              </div>
              {data.activity.length === 0 ? (
                <EmptyState
                  size="compact"
                  title="No activity yet"
                  description="Team and workspace activity will appear here."
                />
              ) : (
                <ul className="divide-y divide-border">
                  {data.activity.map((item, index) => {
                    const Icon = ACTIVITY_ICONS[item.type as keyof typeof ACTIVITY_ICONS] || Sparkles;
                    return (
                      <li
                        key={item.id}
                        className="stagger-item group/act flex items-start gap-3 p-4 transition-colors duration-150 hover:bg-accent/30"
                        style={{ ['--i' as string]: index }}
                      >
                        <div className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-background transition-colors duration-150 group-hover/act:border-primary/40">
                          <Icon className="h-3 w-3 text-muted-foreground transition-colors duration-150 group-hover/act:text-primary" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[12.5px]">{item.summary}</div>
                          <div className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                            {item.actor} · {formatRelativeTime(item.occurred_at)}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border p-5">
                <h3 className="text-base font-medium">Top domains</h3>
                <ViewAllLink to="/dashboard/domains">All</ViewAllLink>
              </div>
              {data.top_domains.length === 0 ? (
                <EmptyState size="compact" title="No domain sends yet" />
              ) : (
                <table className="w-full text-[13px]">
                  <tbody>
                    {data.top_domains.map((domain) => (
                      <tr
                        key={domain.domain}
                        className="border-b border-border transition-colors duration-150 last:border-0 hover:bg-accent/30"
                      >
                        <td className="px-5 py-2.5">{domain.domain}</td>
                        <td className="px-5 py-2.5 font-mono text-muted-foreground">
                          {domain.sent.toLocaleString()}
                        </td>
                        <td className="px-5 py-2.5 text-right font-mono">
                          <span className="text-primary">{domain.delivered}%</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border p-5">
                <h3 className="text-base font-medium">Top templates</h3>
                <ViewAllLink to="/dashboard/templates">All</ViewAllLink>
              </div>
              {data.top_templates.length === 0 ? (
                <EmptyState
                  size="compact"
                  title="No template sends yet"
                  description="Template sends will rank here."
                />
              ) : (
                <table className="w-full text-[13px]">
                  <tbody>
                    {data.top_templates.map((template) => (
                      <tr
                        key={template.id}
                        className="border-b border-border transition-colors duration-150 last:border-0 hover:bg-accent/30"
                      >
                        <td className="max-w-[200px] truncate px-5 py-2.5">{template.name}</td>
                        <td className="px-5 py-2.5 font-mono text-muted-foreground">
                          {template.sent.toLocaleString()}
                        </td>
                        <td className="px-5 py-2.5 text-right font-mono text-primary">
                          {template.open != null ? `${template.open}%` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
