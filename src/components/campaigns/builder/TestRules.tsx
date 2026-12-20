import { PillTabs } from '@/components/avara/PillTabs';
import { FormSelect } from '@/components/form/FormSelect';
import { SettingRow } from '@/components/settings/SettingRow';
import { Slider } from '@/components/ui/slider';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { formatCount } from '@/lib/newsletter/format';

const WAITS = [1, 2, 4, 8, 24].map((hours) => ({ value: String(hours), label: hours === 1 ? '1 hour' : `${hours} hours` }));
const RULES = [{ value: 'click_rate', label: 'Most clicks' }, { value: 'manual', label: 'I pick' }];

/** How many people take part, and how the winner is chosen. */
export function TestRules({ builder: { draft, set, facts } }: { builder: CampaignBuilderState }) {
  return (
    <div className="border-t border-foreground/[0.06] pb-2">
      <div className="px-6 py-5">
        <div className="mb-3 flex justify-between gap-4 text-[13.5px] tabular-nums">
          <span className="font-medium">Test with {draft.share}% of the audience</span>
          <span className="text-muted-foreground">{formatCount(facts.perSide)} people each</span>
        </div>
        <Slider min={10} max={50} step={1} value={[draft.share]} onValueChange={([share]) => set({ share })} aria-label="Share of the audience in the test" />
      </div>
      <div className="border-t border-foreground/[0.06]" />
      <SettingRow title="Winner" description={draft.winnerRule === 'click_rate' ? "If it's a tie or too few click, we ask you." : undefined}>
        <PillTabs label="How the winner is chosen" items={RULES} value={draft.winnerRule} onChange={(rule) => set({ winnerRule: rule === 'manual' ? 'manual' : 'click_rate' })} />
      </SettingRow>
      {draft.winnerRule === 'click_rate' && (
        <>
          <div className="border-t border-foreground/[0.06]" />
          <SettingRow title="Choose it after">
            <FormSelect ariaLabel="Choose the winner after" className="w-36" value={String(draft.waitHours)} onValueChange={(hours) => set({ waitHours: Number(hours) })} options={WAITS} />
          </SettingRow>
        </>
      )}
    </div>
  );
}
