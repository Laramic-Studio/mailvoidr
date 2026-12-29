import { useRef, useState } from 'react';
import EmailEditor from '@/components/email-builder/EmailEditor';
import type { EmailEditorHandle } from '@/components/email-builder/editor-page';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { isBuilderDesign } from '@/lib/email-builder/design';
import { keepBlocks, keptBlocksOf } from '@/lib/email-builder/kept-blocks';
import { parseDocument } from '@/lib/email-builder/parse';
import { toastError } from '@/lib/toast';
import type { CampaignDraft } from '@/lib/newsletter/draft';
import type { TemplateDesign, TemplateVariable } from '@/types';

/** What every subscriber has. */
const READER: TemplateVariable[] = [
  { key: 'first_name', label: 'First name' },
  { key: 'last_name', label: 'Last name' },
  { key: 'name', label: 'Full name' },
  { key: 'email', label: 'Email address' },
];

/** What the editor opens. The campaign has a preview text of its own, so the editor shows and changes that one. */
function openingDesign({ designed, keptDesign, previewText }: CampaignDraft, kind: 'blocks' | 'html'): TemplateDesign | null {
  if (kind === 'blocks' && designed) return { ...designed.design, previewText };
  const kept = keptBlocksOf(keptDesign);
  if (!kept) return null;
  const blocks = { ...kept, previewText };
  return kind === 'blocks' ? (blocks as unknown as TemplateDesign) : keepBlocks(blocks);
}

/** The email editor, opened from a campaign as blocks or as HTML. "Done" saves the email and goes back to the campaign. */
export default function CampaignEmailEditor({ builder }: { builder: CampaignBuilderState }) {
  const { draft, campaign, designing } = builder;
  const editorRef = useRef<EmailEditorHandle>(null);
  const [saving, setSaving] = useState(false);
  const [design] = useState<TemplateDesign | null>(() => openingDesign(draft, designing));

  async function finish() {
    setSaving(true);
    try {
      const made = await editorRef.current.exportDesign();
      const typed = isBuilderDesign(made.design) ? parseDocument(made.design).previewText : null;
      await builder.saveEmail(made, design && typed !== null ? typed : typed || draft.previewText);
    } catch (error) {
      toastError(error, 'Could not save the email.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <EmailEditor
      ref={editorRef}
      design={design}
      html={draft.html}
      startWith={designing}
      variables={READER}
      page={{
        name: campaign.name,
        subject: draft.subject,
        isNew: !design && !draft.html.trim(),
        keepsPreviewText: true,
        saving,
        saveLabel: 'Done',
        onSave: () => void finish(),
        backLabel: 'Back to the campaign',
        onLeave: builder.closeDesigner,
        menu: [],
      }}
    />
  );
}
