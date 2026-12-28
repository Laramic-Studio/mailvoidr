import { lazy, Suspense, type RefObject } from 'react';
import { PillTabs } from '@/components/avara/PillTabs';
import { SelectField } from '@/components/avara/SelectField';
import { TextArea } from '@/components/avara/TextArea';
import type { TemplateEmailEditorHandle } from '@/components/templates/TemplateEmailEditor';
import { Skeleton } from '@/components/ui/skeleton';
import { TemplateVariablesNote } from './TemplateVariablesNote';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import type { ContentMode } from '@/lib/newsletter/draft';
import type { EmailTemplate, TemplateDesign } from '@/types';

const TemplateEmailEditor = lazy(() => import('@/components/templates/TemplateEmailEditor'));

const MODES = [{ value: 'template', label: 'Template' }, { value: 'editor', label: 'Design it' }, { value: 'html', label: 'HTML' }];

/** Three ways to make the email: a saved template, the visual editor, or your own HTML. */
export function BodyEditor({ builder: { draft, set, campaign }, templates, editorRef }: {
  builder: CampaignBuilderState;
  templates: EmailTemplate[];
  editorRef: RefObject<TemplateEmailEditorHandle>;
}) {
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
      {draft.mode === 'editor' && (
        <div className="h-[600px] overflow-hidden rounded-[1.25rem] ring-1 ring-foreground/[0.08]">
          <Suspense fallback={<Skeleton className="h-full w-full" />}>
            <TemplateEmailEditor ref={editorRef} design={(campaign.design_json as TemplateDesign | null) ?? null} />
          </Suspense>
        </div>
      )}
      {draft.mode === 'html' && (
        <>
          <TextArea label="HTML" rows={12} spellCheck={false} className="font-code text-[12.5px]" value={draft.html} onChange={(html) => set({ html })} />
          <TextArea label="Plain text" rows={5} value={draft.text} onChange={(text) => set({ text })} note="For the few apps that don't show HTML." />
        </>
      )}
    </>
  );
}
