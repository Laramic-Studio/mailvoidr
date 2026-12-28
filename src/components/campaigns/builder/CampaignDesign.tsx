import { PenLine } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { EmailFrame } from '@/components/email/EmailFrame';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';

/** The designed email, and the way into the editor. */
export function CampaignDesign({ builder }: { builder: CampaignBuilderState }) {
  const { designed } = builder.draft;
  if (!designed) {
    return (
      <div className="grid place-items-center gap-4 rounded-[1.25rem] border border-dashed border-border px-6 py-14 text-center">
        <p className="text-[13.5px] text-muted-foreground">Start from a ready-made email or a blank page.</p>
        <PillButton primary icon={PenLine} data-testid="campaign-open-editor" onClick={builder.openDesigner}>Design the email</PillButton>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      <EmailFrame html={designed.html} className="h-[560px]" />
      <PillButton icon={PenLine} data-testid="campaign-open-editor" onClick={builder.openDesigner}>Edit the design</PillButton>
    </div>
  );
}
