import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { BackLink } from '@/components/BackLink';
import { AudienceStep } from '@/components/campaigns/builder/AudienceStep';
import { ContentStep } from '@/components/campaigns/builder/ContentStep';
import { ReviewStep } from '@/components/campaigns/builder/ReviewStep';
import { StepRail } from '@/components/campaigns/builder/StepRail';
import { SubjectTestStep } from '@/components/campaigns/builder/SubjectTestStep';
import { TestSendStep } from '@/components/campaigns/builder/TestSendStep';
import { DeleteCampaignButton } from '@/components/campaigns/DeleteCampaignButton';
import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { PageHeader } from '@/components/PageHeader';
import { useCampaignBuilder } from '@/hooks/useCampaignBuilder';
import type { Campaign } from '@/types/newsletter';

const CampaignEmailEditor = lazy(() => import('@/components/campaigns/builder/CampaignEmailEditor'));

const STEPS = [AudienceStep, ContentStep, SubjectTestStep, TestSendStep, ReviewStep];

/** Writes a campaign one step at a time. Each step saves the draft as you continue. */
export default function CampaignBuilder({ campaign }: { campaign: Campaign }) {
  const builder = useCampaignBuilder(campaign);
  const Step = STEPS[builder.step];

  if (builder.designing) {
    return (
      <DashboardLayout chrome="editor">
        <Suspense fallback={<Loader2 aria-label="Opening the editor" className="m-auto h-4 w-4 animate-spin text-muted-foreground" />}>
          <CampaignEmailEditor builder={builder} />
        </Suspense>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <BackLink to="/dashboard/campaigns">Campaigns</BackLink>
      <PageHeader title={builder.campaign.name} actions={<DeleteCampaignButton campaign={builder.campaign} />} />
      <StepRail step={builder.step} onOpen={builder.goTo} />
      <Step builder={builder} />
    </DashboardLayout>
  );
}
