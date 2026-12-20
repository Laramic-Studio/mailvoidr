import { useState } from 'react';
import { ExportMenu } from '@/components/analytics/ExportMenu';
import {
  ApiReport,
  DeliverabilityReport,
  DomainsReport,
  EngagementReport,
  OverviewReport,
  TemplatesReport,
} from '@/components/analytics/reports';
import { DateFilter } from '@/components/avara/DateFilter';
import { PillTabs } from '@/components/avara/PillTabs';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { useReportDates } from '@/hooks/useReportDates';

const REPORTS = {
  overview: { label: 'Overview', View: OverviewReport },
  deliverability: { label: 'Delivery', View: DeliverabilityReport },
  engagement: { label: 'Opens and clicks', View: EngagementReport },
  domains: { label: 'Domains', View: DomainsReport },
  templates: { label: 'Templates', View: TemplatesReport },
  api: { label: 'API', View: ApiReport },
};

const TABS = Object.entries(REPORTS).map(([value, { label }]) => ({ value, label }));

export default function Analytics() {
  const [report, setReport] = useState<keyof typeof REPORTS>('overview');
  const { dates, filter } = useReportDates();
  const { View } = REPORTS[report];

  return (
    <DashboardLayout>
      <PageHeader
        title="Analytics"
        description="See what arrives, what gets opened, and what bounces."
        actions={
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <DateFilter testId="analytics-period" {...filter} />
            <ExportMenu dates={dates} />
          </div>
        }
      />
      <div className="mb-5">
        <PillTabs testId="analytics-tab" label="Report" items={TABS} value={report} onChange={(value) => setReport(value as keyof typeof REPORTS)} />
      </div>
      <View dates={dates} />
    </DashboardLayout>
  );
}
