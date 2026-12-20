import type { RefObject } from 'react';
import { Panel } from '@/components/avara/Panel';
import { TextField } from '@/components/avara/TextField';
import type { TemplateEmailEditorHandle } from '@/components/templates/TemplateEmailEditor';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import type { EmailTemplate } from '@/types';
import { BodyEditor } from './BodyEditor';

/** The subject, the line after it in the inbox, and the email itself. */
export function MessagePanel({ builder, templates, editorRef }: {
  builder: CampaignBuilderState;
  templates: EmailTemplate[];
  editorRef: RefObject<TemplateEmailEditorHandle>;
}) {
  const { draft, set } = builder;
  return (
    <Panel title="Message">
      <div className="space-y-4 px-6 pb-6">
        <TextField
          label="Subject"
          value={draft.subject}
          onChange={(subject) => set({ subject })}
          note={<>Write <code className="font-code text-foreground">{'{{first_name|there}}'}</code> to greet people by name, or with “there” when there is none.</>}
        />
        <TextField label="Preview text (optional)" placeholder="Shown after the subject in the inbox" value={draft.previewText} onChange={(previewText) => set({ previewText })} />
        <BodyEditor builder={builder} templates={templates} editorRef={editorRef} />
      </div>
    </Panel>
  );
}
