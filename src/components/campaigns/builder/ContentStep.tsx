import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { useTemplates } from '@/hooks/useTemplates';
import { contentPatch, emailMissing } from '@/lib/newsletter/draft';
import { campaignContentError } from '@/lib/newsletter/format';
import { toastError } from '@/lib/toast';
import { FooterPanel } from './FooterPanel';
import { InboxPanel } from './InboxPanel';
import { MessagePanel } from './MessagePanel';
import { SenderPanel } from './SenderPanel';
import { StepFooter } from './StepFooter';

export function ContentStep({ builder }: { builder: CampaignBuilderState }) {
  const { draft, facts } = builder;
  const templates = useTemplates().data?.data ?? [];

  function save() {
    const problem = campaignContentError({ ...draft, allowedDomains: facts.allowedDomains }) ?? emailMissing(draft);
    if (problem) return toastError(null, problem);
    void builder.save(contentPatch(draft, facts.fromAddress, templates.find((item) => item.id === draft.templateId)), 'Could not save the content.');
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-5">
        <SenderPanel builder={builder} />
        <MessagePanel builder={builder} templates={templates} />
        <StepFooter onBack={builder.back} onNext={save} busy={builder.saving} />
      </div>
      <aside className="space-y-5 lg:sticky lg:top-4">
        <InboxPanel name={draft.fromName} subject={draft.subject} preview={draft.previewText} />
        <FooterPanel footer={facts.footer} />
      </aside>
    </div>
  );
}
