import { useRef, useState } from 'react';
import type { TemplateEmailEditorHandle } from '@/components/templates/TemplateEmailEditor';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { useTemplates } from '@/hooks/useTemplates';
import { contentPatch } from '@/lib/newsletter/draft';
import { campaignContentError } from '@/lib/newsletter/format';
import { toastError } from '@/lib/toast';
import { FooterPanel } from './FooterPanel';
import { InboxPanel } from './InboxPanel';
import { MessagePanel } from './MessagePanel';
import { SenderPanel } from './SenderPanel';
import { StepFooter } from './StepFooter';

export function ContentStep({ builder }: { builder: CampaignBuilderState }) {
  const { draft, facts } = builder;
  const editorRef = useRef<TemplateEmailEditorHandle>(null);
  const [exporting, setExporting] = useState(false);
  const templates = useTemplates().data?.data ?? [];

  async function save() {
    const problem = campaignContentError({ ...draft, allowedDomains: facts.allowedDomains })
      ?? (draft.mode === 'template' && !draft.templateId ? 'Choose a template.' : null);
    if (problem) return toastError(null, problem);
    if (draft.mode === 'editor' && !editorRef.current?.isReady()) return toastError(null, 'The editor is still loading. Try again in a moment.');

    setExporting(true);
    try {
      const designed = draft.mode === 'editor' ? await editorRef.current!.exportDesign() : null;
      if (designed) builder.set({ html: designed.html });
      await builder.save(contentPatch(draft, facts.fromAddress, templates.find((item) => item.id === draft.templateId), designed), 'Could not save the content.');
    } catch (error) {
      toastError(error, 'Could not read the design.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5">
        <SenderPanel builder={builder} />
        <MessagePanel builder={builder} templates={templates} editorRef={editorRef} />
        <StepFooter onBack={builder.back} onNext={() => void save()} busy={builder.saving || exporting} />
      </div>
      <aside className="space-y-5 lg:sticky lg:top-4">
        <InboxPanel name={draft.fromName} subject={draft.subject} preview={draft.previewText} />
        <FooterPanel footer={facts.footer} />
      </aside>
    </div>
  );
}
