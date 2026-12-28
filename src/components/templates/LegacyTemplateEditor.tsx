import type { useTemplateEditor } from '@/hooks/useTemplateEditor';
import { TemplateEditorHeader } from './TemplateEditorHeader';
import TemplateEmailEditor from './TemplateEmailEditor';
import { TemplatePreviewDialog } from './TemplatePreviewDialog';

/** Unlayer, for designs made before our own editor. Remove it when none are left. */
export default function LegacyTemplateEditor({ editor }: { editor: ReturnType<typeof useTemplateEditor> }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <TemplateEditorHeader
        templateName={editor.template.name}
        subject={editor.subject}
        viewingHistoricalVersion={editor.viewingHistoricalVersion}
        showLegacyBanner={editor.showLegacyBanner}
        previewPending={editor.previewPending}
        savePending={editor.savePending}
        primaryActionLabel={editor.viewingHistoricalVersion ? 'Publish' : 'Save'}
        onEditSubject={editor.openSubjectEditor}
        onOpenDetails={() => editor.setSettingsOpen(true)}
        onOpenVersions={() => editor.setVersionsOpen(true)}
        onPreview={editor.handlePreview}
        onPrimaryAction={editor.viewingHistoricalVersion ? editor.handlePublishNewVersion : editor.handleSave}
      />
      <div className="min-h-0 flex-1 overflow-hidden bg-card">
        <TemplateEmailEditor key={editor.selectedVersionId ?? editor.template.id} ref={editor.editorRef} design={editor.editorDesign} variables={editor.editorVariables} />
      </div>
      <TemplatePreviewDialog open={editor.previewOpen} preview={editor.previewData} onClose={() => editor.setPreviewOpen(false)} />
    </div>
  );
}
