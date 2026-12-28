import { PillTabs } from '@/components/avara/PillTabs';
import { SelectField } from '@/components/avara/SelectField';
import { TextArea } from '@/components/avara/TextArea';
import { CampaignDesign } from './CampaignDesign';
import { TemplateVariablesNote } from './TemplateVariablesNote';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import type { ContentMode } from '@/lib/newsletter/draft';
import type { EmailTemplate } from '@/types';

const MODES = [{ value: 'editor', label: 'Design it' }, { value: 'template', label: 'Template' }, { value: 'html', label: 'HTML' }];

/** Three ways to make the email: the editor, a saved template, or your own HTML. */
export function BodyEditor({ builder, templates }: {
  builder: CampaignBuilderState;
  templates: EmailTemplate[];
}) {
  const { draft, set } = builder;
  return (
    <>
      <PillTabs label="How to make the email" items={MODES} value={draft.mode} onChange={(mode) => set({ mode: mode as ContentMode })} testId="campaign-mode" />
      {draft.mode === 'template' && (
        <div>
          <SelectField
            label="Template"
            placeholder={templates.length ? 'Choose a template' : 'No templates yet'}
            value={draft.templateId}
            onValueChange={(templateId) => set({ templateId })}
            options={templates.map((item) => ({ value: item.id, label: item.name }))}
          />
          <TemplateVariablesNote template={templates.find((item) => item.id === draft.templateId)} />
        </div>
      )}
      {draft.mode === 'editor' && <CampaignDesign builder={builder} />}
      {draft.mode === 'html' && (
        <>
          <TextArea label="HTML" rows={12} spellCheck={false} className="font-code text-[12.5px]" value={draft.html} onChange={(html) => set({ html })} />
          <TextArea label="Plain text" rows={5} value={draft.text} onChange={(text) => set({ text })} note="For the few apps that don't show HTML." />
        </>
      )}
    </>
  );
}
