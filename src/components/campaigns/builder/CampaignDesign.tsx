import { CodeXml, PenLine } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { EmailFrame } from '@/components/email/EmailFrame';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { writtenHtml } from '@/lib/newsletter/draft';

const WORDS = {
  blocks: { hint: 'Start from a ready-made email or a blank page.', start: 'Design the email', edit: 'Edit the design', icon: PenLine },
  html: { hint: 'Write your own HTML, or paste it in.', start: 'Write HTML', edit: 'Edit the HTML', icon: CodeXml },
};

/** The email as it stands, and the way into the editor. */
export function CampaignDesign({ builder }: { builder: CampaignBuilderState }) {
  const kind = builder.draft.mode === 'html' ? 'html' : 'blocks';
  const { start, edit, icon } = WORDS[kind];
  const hasKeptBlocks = kind === 'blocks' && builder.draft.keptDesign !== null;
  const hint = hasKeptBlocks ? 'Your blocks from before you switched to HTML are still here.' : WORDS[kind].hint;
  const html = writtenHtml(builder.draft);
  const open = () => builder.openDesigner(kind);

  if (!html.trim()) {
    return (
      <div className="grid place-items-center gap-4 rounded-[1.25rem] border border-dashed border-border px-6 py-14 text-center">
        <p className="text-[13.5px] text-muted-foreground">{hint}</p>
        <PillButton primary icon={icon} data-testid="campaign-open-editor" onClick={open}>{hasKeptBlocks ? 'Go back to your blocks' : start}</PillButton>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <EmailFrame html={html} className="h-[560px]" />
      <PillButton icon={icon} data-testid="campaign-open-editor" onClick={open}>{edit}</PillButton>
    </div>
  );
}
