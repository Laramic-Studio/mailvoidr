import { Link } from 'react-router-dom';
import { Panel } from '@/components/avara/Panel';
import { SelectField } from '@/components/avara/SelectField';
import { TextField } from '@/components/avara/TextField';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { audiencePatch, splitList } from '@/lib/newsletter/draft';
import { ReceiptPanel } from './ReceiptPanel';
import { StepFooter } from './StepFooter';

export function AudienceStep({ builder }: { builder: CampaignBuilderState }) {
  const { draft, set, facts, campaign } = builder;
  const none = facts.audiences.isSuccess && facts.audienceRows.length === 0;
  const tags = (list: string) => splitList(list).join();
  const tagsChanged = tags(draft.includeTags) !== campaign.include_tags.join() || tags(draft.excludeTags) !== campaign.exclude_tags.join();

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-5">
        <Panel title="Audience">
          <div className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
            <SelectField
              label="Send to"
              className="sm:col-span-2"
              placeholder="Choose an audience"
              value={draft.audienceId}
              onValueChange={(audienceId) => set({ audienceId })}
              options={facts.audienceRows.map((item) => ({ value: item.id, label: item.name }))}
              note={none && <>You have no audience yet. <Link to="/dashboard/audiences" className="text-primary hover:underline">Create one</Link></>}
            />
            <TextField label="Only people tagged" placeholder="customers, launch" value={draft.includeTags} onChange={(includeTags) => set({ includeTags })} note="Leave empty for everyone." />
            <TextField label="Leave out people tagged" value={draft.excludeTags} onChange={(excludeTags) => set({ excludeTags })} />
          </div>
        </Panel>
        <StepFooter onNext={() => void builder.save(audiencePatch(draft), 'Could not save the audience.')} busy={builder.saving} disabled={!draft.audienceId} />
      </div>
      {facts.audience && <ReceiptPanel facts={facts} tagsChanged={tagsChanged} />}
    </div>
  );
}
