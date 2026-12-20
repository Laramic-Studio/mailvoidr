import type {
  AnalyticsDomainsResponse,
  AnalyticsEngagementResponse,
  AnalyticsOverviewResponse,
  AnalyticsTemplatesResponse,
  DashboardDates,
  DashboardPeriod,
  ReportDates,
  ReportStep,
} from '@/types';
import { api } from '@/lib/api';

export interface AnalyticsApiUsageResponse extends ReportDates {
  summary: {
    requests: number;
    error_rate: number;
    client_errors: number;
    server_errors: number;
    p50_ms: number | null;
    p95_ms: number | null;
  };
  chart: Array<ReportStep & { requests: number; errors: number }>;
  endpoints: Array<{
    method: string;
    endpoint: string;
    requests: number;
    errors: number;
    avg_ms: number | null;
  }>;
  statuses: Array<{ status: number; requests: number }>;
}

const fetchReport = async <T>(report: string, dates: DashboardDates): Promise<T> =>
  (await api.get<T>(`/analytics/${report}`, { params: dates })).data;

export const fetchAnalyticsApiUsage = (dates: DashboardDates) => fetchReport<AnalyticsApiUsageResponse>('api', dates);
export const fetchAnalyticsOverview = (dates: DashboardDates) => fetchReport<AnalyticsOverviewResponse>('overview', dates);
export const fetchAnalyticsEngagement = (dates: DashboardDates) => fetchReport<AnalyticsEngagementResponse>('engagement', dates);
export const fetchAnalyticsDomains = (dates: DashboardDates) => fetchReport<AnalyticsDomainsResponse>('domains', dates);
export const fetchAnalyticsTemplates = (dates: DashboardDates) => fetchReport<AnalyticsTemplatesResponse>('templates', dates);

export type AnalyticsExportType = 'sends' | 'engagement';

function parseFilename(contentDisposition: string | undefined, fallback: string): string {
  if (!contentDisposition) return fallback;
  const match = /filename="?([^";]+)"?/i.exec(contentDisposition);
  return match?.[1] ?? fallback;
}

export async function downloadAnalyticsExport(
  type: AnalyticsExportType,
  dates: { period?: DashboardPeriod; from?: string; to?: string } = {},
): Promise<void> {
  const response = await api.get(`/analytics/export/${type}`, {
    params: dates,
    responseType: 'blob',
  });

  const fallback = `mailvoidr-${type}-${dates.period ?? 'custom'}.csv`;
  const filename = parseFilename(response.headers['content-disposition'], fallback);
  const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
}
