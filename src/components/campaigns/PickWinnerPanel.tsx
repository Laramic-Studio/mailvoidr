import { Panel } from '@/components/avara/Panel';
import { PillButton } from '@/components/avara/PillButton';
import { WELL } from '@/components/avara/styles';
import type { CampaignControls } from '@/hooks/useCampaignControls';
import { formatCount } from '@/lib/newsletter/format';
import { cn } from '@/lib/utils';
import type { Campaign } from '@/types/newsletter';

/** Asks for the winning subject line when the clicks did not decide it. */
export function PickWinnerPanel({ campaign, controls, readOnly }: { campaign: Campaign; controls: CampaignControls; readOnly?: boolean }) {
  const choices = [
    { variant: 'a', subject: campaign.subject, clicks: campaign.ab_variant_a_clicks },
    { variant: 'b', subject: campaign.subject_b, clicks: campaign.ab_variant_b_clicks },
  ] as const;

  return (
    <Panel title="Choose the winning subject" description="The clicks were tied or too few to decide. Everyone else gets the one you pick.">
      <div className="grid gap-3 px-6 pb-6 sm:grid-cols-2">
        {choices.map(({ variant, subject, clicks }) => (
          <div key={variant} className={cn('flex flex-col rounded-[1.25rem] p-5', WELL)}>
            <p className="text-[12.5px] text-muted-foreground">Subject {variant.toUpperCase()} · {formatCount(clicks)} clicks</p>
            <p className="mb-4 mt-1 flex-1 text-[15px] font-medium">{subject || 'No subject'}</p>
            {!readOnly && (
              <PillButton primary disabled={controls.pending} onClick={() => controls.pick(variant)} className="w-fit">
                Send subject {variant.toUpperCase()}
              </PillButton>
            )}
          </div>
        ))}
      </div>
    </Panel>
  );
}
