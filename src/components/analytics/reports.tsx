import { useAnalyticsApiUsage, useAnalyticsDomains, useAnalyticsEngagement, useAnalyticsOverview, useAnalyticsTemplates } from '@/hooks/useAnalytics';
import { apiMetrics, deliveryMetrics, domainMetrics, engagementMetrics, overviewMetrics, templateMetrics } from '@/lib/analytics';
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

export function DeliverabilityReport({ dates }: ReportProps) {
  return (
    <Report query={useAnalyticsOverview(dates)} metrics={(data) => deliveryMetrics(data.summary)}>
      {(data) => (
        <div className={PAIR}>
          <SentChart rate data={data} />
          <BouncesChart data={data} />
        </div>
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

export function DomainsReport({ dates }: ReportProps) {
  return (
    <Report query={useAnalyticsDomains(dates)} metrics={({ data }) => domainMetrics(data)}>
      {({ data }) => <DomainTable rows={data} />}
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
