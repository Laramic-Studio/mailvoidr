import { useParams } from 'react-router-dom';
import { PanelSkeleton } from '@/components/avara/PanelSkeleton';
import { BackLink } from '@/components/BackLink';
import { RecipientsCard } from '@/components/campaigns/report/RecipientsCard';
import { ReportMetrics } from '@/components/campaigns/report/ReportMetrics';
import { SubjectTestPanel } from '@/components/campaigns/report/SubjectTestPanel';
import { TopLinksPanel } from '@/components/campaigns/report/TopLinksPanel';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { QueryErrorState } from '@/components/QueryErrorState';
import { useCampaign, useCampaignReport } from '@/hooks/useNewsletter';

export default function CampaignReport() {
  const { id = '' } = useParams();
  const campaign = useCampaign(id).data?.campaign;
  const query = useCampaignReport(id);
  const report = query.data?.report;

  return (
    <DashboardLayout>
      <BackLink to={`/dashboard/campaigns/${id}`}>{campaign?.name ?? 'Campaign'}</BackLink>
      <PageHeader title="Report" description={campaign?.subject ?? undefined} />
      {report ? (
        <div className="space-y-5">
          <ReportMetrics report={report} />
          {report.ab && <SubjectTestPanel test={report.ab} />}
          <TopLinksPanel links={report.top_links} />
          <RecipientsCard id={id} />
        </div>
      ) : query.isError ? (
        <QueryErrorState error={query.error} subject="this report" onRetry={() => void query.refetch()} retrying={query.isFetching} framed />
      ) : (
        <PanelSkeleton label="Loading report" />
      )}
    </DashboardLayout>
  );
}
