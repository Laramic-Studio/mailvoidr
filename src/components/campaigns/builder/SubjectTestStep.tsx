import { Notice } from '@/components/avara/Notice';
import { Panel } from '@/components/avara/Panel';
import { TextField } from '@/components/avara/TextField';
import { Switch } from '@/components/ui/switch';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { subjectTestPatch } from '@/lib/newsletter/draft';
import { toastError } from '@/lib/toast';
import { StepFooter } from './StepFooter';
import { TestRules } from './TestRules';

export function SubjectTestStep({ builder }: { builder: CampaignBuilderState }) {
  const { draft, set, facts } = builder;

  const save = () => {
    if (draft.testing && (!draft.subject.trim() || !draft.subjectB.trim())) return toastError(null, 'Write both subjects.');
    void builder.save(subjectTestPatch(draft), 'Could not save the subject test.');
  };

  return (
    <div className="max-w-3xl space-y-5">
      <Panel
        title="Test two subjects"
        description="Some people get each one. Everyone else gets the winner."
        className={draft.testing ? undefined : 'pb-2'}
        action={
          <Switch
            checked={draft.testing}
            disabled={!facts.canTest && !draft.testing}
            onCheckedChange={(testing) => set({ testing })}
            aria-label="Test two subjects"
            data-testid="campaign-ab"
          />
        }
      >
        {draft.testing && (
          <>
            <div className="grid gap-4 px-6 pb-6 sm:grid-cols-2">
              <TextField label="Subject A" value={draft.subject} onChange={(subject) => set({ subject })} />
              <TextField label="Subject B" value={draft.subjectB} onChange={(subjectB) => set({ subjectB })} />
            </div>
            <TestRules builder={builder} />
          </>
        )}
      </Panel>
      {!facts.canTest && (
        <Notice>
          {facts.blockers.map((reason) => <p key={reason}>{reason}</p>)}
        </Notice>
      )}
      <StepFooter onBack={builder.back} onNext={save} busy={builder.saving} disabled={draft.testing && !facts.canTest} label={draft.testing ? 'Continue' : 'Continue without a test'} />
    </div>
  );
}
