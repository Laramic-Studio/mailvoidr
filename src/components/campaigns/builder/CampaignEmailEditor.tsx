import { useRef, useState } from 'react';
import EmailBuilder from '@/components/email-builder/EmailBuilder';
import type { EmailEditorHandle } from '@/components/email-builder/editor-page';
import type { CampaignBuilderState } from '@/hooks/useCampaignBuilder';
import { compileEmail } from '@/lib/email-builder/compile';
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

/** The email editor, opened from a campaign. "Done" saves the email and goes back to the campaign. */
export default function CampaignEmailEditor({ builder }: { builder: CampaignBuilderState }) {
  const { draft, campaign } = builder;
  const editorRef = useRef<EmailEditorHandle>(null);
  const [saving, setSaving] = useState(false);
  /** The campaign has a preview text of its own. The editor shows and changes that one. */
  const [design] = useState<TemplateDesign | null>(() => draft.designed && { ...draft.designed.design, previewText: draft.previewText });

  async function finish() {
    setSaving(true);
    try {
      const { design: made } = await editorRef.current.exportDesign();
      const doc = parseDocument(made);
      const previewText = design ? doc.previewText : doc.previewText || draft.previewText;
      // The server adds the campaign's preview text when it sends, so it is left out here.
      const html = await compileEmail({ ...doc, previewText: '' });
      await builder.saveDesign({ html, design: made }, previewText);
    } catch (error) {
      toastError(error, 'Could not save the email.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <EmailBuilder
      ref={editorRef}
      design={design}
      variables={READER}
      page={{
        name: campaign.name,
        subject: draft.subject,
        isNew: !design,
        isHtmlOnly: !design && Boolean(draft.html.trim()),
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
