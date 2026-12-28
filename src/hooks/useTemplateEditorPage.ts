import { History, Settings2, Type } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { EditorPage } from '@/components/email-builder/editor-page';
import type { useTemplateEditor } from '@/hooks/useTemplateEditor';

/** The template as the email editor sees it. */
export function useTemplateEditorPage(editor: ReturnType<typeof useTemplateEditor>): EditorPage {
  const navigate = useNavigate();
  const older = editor.viewingHistoricalVersion;

  return {
    name: editor.template?.name ?? '',
    subject: editor.subject,
    onEditSubject: editor.openSubjectEditor,
    isOlderVersion: older,
    isNew: !editor.current,
    isHtmlOnly: editor.isHtmlOnly,
    saving: editor.savePending,
    saveLabel: older ? 'Restore' : 'Save',
    onSave: older ? editor.handlePublishNewVersion : editor.handleSave,
    backLabel: 'Back to templates',
    onLeave: () => navigate('/dashboard/templates'),
    menu: [
      { label: 'Subject', icon: Type, onSelect: editor.openSubjectEditor },
      { label: 'Details and variables', icon: Settings2, onSelect: () => editor.setSettingsOpen(true) },
      { label: 'Versions', icon: History, onSelect: () => editor.setVersionsOpen(true) },
    ],
  };
}
