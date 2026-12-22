import { useAnalyticsApiUsage, useAnalyticsDomains, useAnalyticsEngagement, useAnalyticsOverview, useAnalyticsTemplates } from '@/hooks/useAnalytics';
import { apiMetrics, deliveryMetrics, engagementMetrics, overviewMetrics, templateMetrics } from '@/lib/analytics';
import type { DashboardDates } from '@/types';
import { ApiUsagePanel } from './ApiUsagePanel';
import { AudienceBreakdown } from './AudienceBreakdown';
import { BouncesChart } from './BouncesChart';
import { OpensChart } from './OpensChart';
import { Report } from './Report';
import { DomainTable, TemplateTable } from './SenderTables';
import { SentChart } from './SentChart';

interface ReportProps {
  dates: DashboardDates;
}

const PAIR = 'grid gap-4 lg:grid-cols-2 lg:gap-5';

export function OverviewReport({ dates }: ReportProps) {
  const domains = useAnalyticsDomains(dates).data;
  const templates = useAnalyticsTemplates(dates).data;

  return (
    <Report query={useAnalyticsOverview(dates)} metrics={(data) => overviewMetrics(data.summary)}>
      {(data) => (
        <>
          <SentChart data={data} />
          <div className={PAIR}>
            {domains && <DomainTable rows={domains.data} limit={5} />}
            {templates && <TemplateTable rows={templates.data} limit={5} />}
          </div>
        </>
      )}
    </Report>
  );
}

/** Whether email arrives: bounces next to each sending domain, then the delivery rate across the page. */
export function DeliverabilityReport({ dates }: ReportProps) {
  const domains = useAnalyticsDomains(dates).data?.data;

  return (
    <Report query={useAnalyticsOverview(dates)} metrics={(data) => deliveryMetrics(data.summary, domains)}>
      {(data) => (
        <>
          <div className="grid gap-4 lg:grid-cols-3 lg:gap-5">
            <BouncesChart data={data} className="lg:col-span-2" />
            {domains && <DomainTable rows={domains} />}
          </div>
          <SentChart rate data={data} />
        </>
      )}
    </Report>
  );
}

export function EngagementReport({ dates }: ReportProps) {
  return (
    <Report query={useAnalyticsEngagement(dates)} metrics={engagementMetrics}>
      {(data) => (
        <>
          <OpensChart data={data} />
          <AudienceBreakdown data={data} />
        </>
      )}
    </Report>
  );
}

export function TemplatesReport({ dates }: ReportProps) {
  return (
    <Report query={useAnalyticsTemplates(dates)} metrics={({ data }) => templateMetrics(data)}>
      {({ data }) => <TemplateTable rows={data} />}
    </Report>
  );
}

export function ApiReport({ dates }: ReportProps) {
  return (
    <Report query={useAnalyticsApiUsage(dates)} metrics={apiMetrics}>
      {(data) => <ApiUsagePanel data={data} />}
    </Report>
  );
}
