import { useRef, useState } from 'react';
import EmailEditor from '@/components/email-builder/EmailEditor';
import type { EmailEditorHandle } from '@/components/email-builder/editor-page';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { parseDocument } from '@/lib/email-builder/parse';
import { toastError } from '@/lib/toast';
import type { TemplateDesign, TemplateVariable } from '@/types';

/** What every subscriber has. */
const READER: TemplateVariable[] = [
  { key: 'first_name', label: 'First name' },
  { key: 'last_name', label: 'Last name' },
  { key: 'name', label: 'Full name' },
  { key: 'email', label: 'Email address' },
];

/** The email editor, opened from a campaign as blocks or as HTML. "Done" saves the email and goes back to the campaign. */
export default function CampaignEmailEditor({ builder }: { builder: CampaignBuilderState }) {
  const { draft, campaign, designing } = builder;
  const editorRef = useRef<EmailEditorHandle>(null);
  const [saving, setSaving] = useState(false);
  /** The campaign has a preview text of its own. The editor shows and changes that one. */
  const [design] = useState<TemplateDesign | null>(() => (designing === 'blocks' && draft.designed ? { ...draft.designed.design, previewText: draft.previewText } : null));

  async function finish() {
    setSaving(true);
    try {
      const made = await editorRef.current.exportDesign();
      const typed = made.design && parseDocument(made.design).previewText;
      await builder.saveEmail(made, design && made.design ? typed : typed || draft.previewText);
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
