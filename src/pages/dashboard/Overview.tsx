import { useState } from 'react';
import { Plus } from 'lucide-react';
import { DateFilter } from '@/components/avara/DateFilter';
import { PillButton } from '@/components/avara/PillButton';
import { LogDrawer } from '@/components/email-logs/LogDrawer';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { NewCampaignDialog } from '@/components/newsletter/NewCampaignDialog';
import { OverviewContent } from '@/components/overview/OverviewContent';
import { ReportSkeleton } from '@/components/ReportSkeleton';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorState } from '@/components/QueryErrorState';
import { useDashboardOverview } from '@/hooks/useDashboard';
import { useReportDates } from '@/hooks/useReportDates';

export default function DashboardOverview() {
  const { dates, filter } = useReportDates();
  const [openSend, setOpenSend] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const { data, isError, error, refetch, isFetching, isPlaceholderData } = useDashboardOverview(dates);

  return (
    <DashboardLayout>
      <PageHeader
        title="Overview"
        description="How your emails are doing in this workspace."
        actions={
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <DateFilter testId="overview-period" {...filter} />
            <PillButton primary icon={Plus} data-testid="overview-new-campaign" onClick={() => setCreating(true)}>
              New campaign
            </PillButton>
          </div>
        }
      />
      {isError ? (
        <QueryErrorState framed error={error} subject="your overview" onRetry={() => void refetch()} retrying={isFetching} />
      ) : data ? (
        <OverviewContent data={data} stale={isPlaceholderData} onOpenSend={setOpenSend} />
      ) : (
        <ReportSkeleton label="Loading overview" testId="overview-loading" />
      )}
      <NewCampaignDialog open={creating} onOpenChange={setCreating} />
      <LogDrawer id={openSend} onClose={() => setOpenSend(null)} />
    </DashboardLayout>
  );
}
