import { useNavigate } from 'react-router-dom';
import { Notice } from '@/components/avara/Notice';
import { PillLink } from '@/components/avara/PillLink';
import { BackLink } from '@/components/BackLink';
import { CampaignFacts } from '@/components/campaigns/CampaignFacts';
import { CampaignPreview } from '@/components/campaigns/CampaignPreview';
import { DeleteCampaignButton } from '@/components/campaigns/DeleteCampaignButton';
import { MetricGrid } from '@/components/campaigns/MetricGrid';
import { PickWinnerPanel } from '@/components/campaigns/PickWinnerPanel';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { BannerAction } from '@/components/newsletter/BannerAction';
import { CampaignStateBanner } from '@/components/newsletter/CampaignStateBanner';
import { StatusPill } from '@/components/newsletter/StatusPill';
import { PageHeader } from '@/components/PageHeader';
import { useCampaignControls } from '@/hooks/useCampaignControls';
import { useCanEdit } from '@/hooks/useCanEdit';
import { useNewsletterSettings } from '@/hooks/useNewsletter';
import { campaignActions, complaintWarningCopy, formatCount, formatInZone, formatRate } from '@/lib/newsletter/format';
import { campaignPolicy, reviewDetail } from '@/lib/newsletter/policy';
import type { Campaign } from '@/types/newsletter';

/** A campaign that is no longer a draft: how far it got, and what can still be done. */
export default function CampaignDetail({ campaign }: { campaign: Campaign }) {
  const navigate = useNavigate();
  const canEdit = useCanEdit();
  const settings = useNewsletterSettings();
  const controls = useCampaignControls(campaign.id);
  const policy = campaignPolicy(campaign, settings.data);

  return (
    <DashboardLayout>
      <BackLink to="/dashboard/campaigns">Campaigns</BackLink>
      <PageHeader
        title={campaign.name}
        description={campaign.status === 'scheduled' ? `Sends ${formatInZone(campaign.scheduled_at, campaign.timezone).replace(/_/g, ' ')}.` : undefined}
        actions={
          <>
            <StatusPill status={campaign.status} />
            {canEdit && campaignActions(campaign.status).map((action) => (
              <BannerAction
                key={action}
                action={action}
                pending={controls.pending}
                onEdit={() => navigate(`/dashboard/campaigns/${campaign.id}?edit=1`)}
                onCancel={() => controls.setCancelling(true)}
                onPause={controls.pause}
                onResume={controls.resume}
              />
            ))}
            {campaign.sent_count > 0 && <PillLink to={`/dashboard/campaigns/${campaign.id}/report`} testId="campaign-report">View report</PillLink>}
            <DeleteCampaignButton campaign={campaign} />
          </>
        }
      />
      <div className="space-y-5">
        {campaign.status !== 'scheduled' && (
          <CampaignStateBanner
            {...policy}
            status={campaign.status}
            readOnly
            autoPauseReason={campaign.auto_pause_reason}
            reviewDetail={reviewDetail(campaign, policy)}
            sentCount={campaign.sent_count}
            totalRecipients={campaign.total_recipients}
            recentSendsPerMinute={campaign.recent_sends_per_minute}
          />
        )}
        {campaign.complaint_warning && campaign.status !== 'auto_paused' && <Notice tone="warn">{complaintWarningCopy(policy)}</Notice>}
        {campaign.ab_status === 'needs_manual_pick' && <PickWinnerPanel campaign={campaign} controls={controls} readOnly={!canEdit} />}
        <MetricGrid
          metrics={[
            { label: 'Recipients', value: formatCount(campaign.total_recipients ?? campaign.eligible_count) },
            { label: 'Sent', value: formatCount(campaign.sent_count) },
            { label: 'Click rate', value: formatRate(campaign.click_rate) },
          ]}
        />
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <CampaignFacts campaign={campaign} policy={policy} />
          <CampaignPreview campaign={campaign} />
        </div>
      </div>
      <ConfirmDialog
        open={controls.cancelling}
        onClose={() => controls.setCancelling(false)}
        title={`Cancel ${campaign.name}?`}
        description="Anyone who hasn't received it yet won't. A cancelled campaign can't be started again."
        confirmLabel="Cancel campaign"
        pending={controls.pending}
        onConfirm={() => void controls.cancel()}
      />
    </DashboardLayout>
  );
}
