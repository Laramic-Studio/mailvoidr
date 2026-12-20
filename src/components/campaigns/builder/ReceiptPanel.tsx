import { Facts } from '@/components/avara/Facts';
import { Panel } from '@/components/avara/Panel';
import { AnimatedNumber } from '@/components/AnimatedNumber';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { formatCount } from '@/lib/newsletter/format';
import { limitLine } from '@/lib/newsletter/policy';

/** How many people the chosen audience comes to, and who is left out. */
export function ReceiptPanel({ facts, tagsChanged }: { facts: CampaignBuilderState['facts']; tagsChanged: boolean }) {
  const limit = limitLine(facts.policy);
  return (
    <Panel title="Will receive it">
      <div className="px-6 pb-4">
        <AnimatedNumber value={formatCount(facts.eligible)} className="text-[34px] font-medium leading-none tracking-tight" />
        {tagsChanged && <p className="mt-2 text-[12.5px] text-muted-foreground">Before tags. They are counted when you continue.</p>}
      </div>
      <Facts
        rows={[
          ['Not confirmed yet', formatCount(facts.pending)],
          ['Unsubscribed or bounced', formatCount(facts.suppressed)],
          ...(limit ? [['Your limit', limit] as const] : []),
        ]}
      />
    </Panel>
  );
}
