import { Panel } from '@/components/avara/Panel';
import { WELL } from '@/components/avara/styles';
import { StatusPill } from '@/components/newsletter/StatusPill';
import { abPickedByLabel, formatCount, formatRate } from '@/lib/newsletter/format';
import { cn } from '@/lib/utils';
import type { CampaignReport } from '@/types/newsletter';

/** The two subject lines side by side, and which one won. */
export function SubjectTestPanel({ test }: { test: NonNullable<CampaignReport['ab']> }) {
  return (
    <Panel title="Subject test" description={abPickedByLabel(test.picked_by)}>
      <div className="grid gap-3 px-6 pb-6 md:grid-cols-2">
        {test.variants.map((variant) => (
          <article key={variant.variant} className={cn('rounded-[1.25rem] p-5', WELL)}>
            <div className="flex min-h-6 items-center justify-between gap-3 text-[12.5px] text-muted-foreground">
              Subject {variant.variant.toUpperCase()}
              {variant.winner && <StatusPill status="winner_picked" />}
            </div>
            <p className="mt-1.5 text-[15px] font-medium">{variant.subject || 'No subject'}</p>
            <p className="mt-4 text-[22px] font-medium leading-none tabular-nums tracking-tight">{formatRate(variant.click_rate)}</p>
            <p className="mt-1.5 text-[12.5px] tabular-nums text-muted-foreground">
              {formatCount(variant.unique_clicks)} of {formatCount(variant.recipients)} clicked
            </p>
          </article>
        ))}
      </div>
    </Panel>
  );
}
