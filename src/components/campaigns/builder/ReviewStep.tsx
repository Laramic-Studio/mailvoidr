import { Facts } from '@/components/avara/Facts';
import { Notice } from '@/components/avara/Notice';
import { Panel } from '@/components/avara/Panel';
import { PillLink } from '@/components/avara/PillLink';
import { CampaignPreview } from '@/components/campaigns/CampaignPreview';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { useCampaignSend } from '@/hooks/useCampaignSend';
import { formatCount, US_ADDRESS_REQUIRED_COPY } from '@/lib/newsletter/format';
import { SendDialog } from './SendDialog';
import { StepFooter } from './StepFooter';
import { WhenPanel } from './WhenPanel';

export function ReviewStep({ builder }: { builder: CampaignBuilderState }) {
  const { campaign, draft, facts } = builder;
  const sending = useCampaignSend(campaign);
  const label = sending.later ? 'Schedule' : facts.needsReview ? 'Submit for review' : 'Send now';

  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div className="space-y-5">
        <Panel title="Check before it goes">
          <Facts
            rows={[
              ['Audience', facts.audience?.name ?? campaign.audience_name ?? '—'],
              ['Recipients', formatCount(facts.recipients)],
              ['From', facts.fromAddress ? `${draft.fromName} <${facts.fromAddress}>` : '—'],
              [draft.testing ? 'Subject A' : 'Subject', draft.subject || '—'],
              ...(draft.testing ? [['Subject B', draft.subjectB || '—'] as const] : []),
              ...(facts.duration ? [['Takes', facts.duration.replace(' to send', '').toLowerCase()] as const] : []),
            ]}
          />
        </Panel>
        <WhenPanel sending={sending} />
        {facts.addressMissing && (
          <Notice tone="error" alert action={<PillLink small to="/dashboard/settings?section=newsletters">Add address</PillLink>}>{US_ADDRESS_REQUIRED_COPY}</Notice>
        )}
        {facts.reviewNote && <Notice>{facts.reviewNote}</Notice>}
        <StepFooter onBack={builder.back} onNext={() => sending.setConfirming(true)} label={label} disabled={facts.addressMissing || !facts.fromAddress || !sending.ready} />
      </div>
      <CampaignPreview campaign={campaign} />
      <SendDialog sending={sending} label={label} recipients={facts.recipients} from={facts.fromAddress} />
    </div>
  );
}
