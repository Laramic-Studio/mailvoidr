import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { LayoutTemplate } from 'lucide-react';
import { TRAY } from '@/components/avara/styles';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { useHtmlDocument } from '@/hooks/email-builder/useHtmlDocument';
import { useHtmlPreview } from '@/hooks/email-builder/useHtmlPreview';
import { useSaveKey } from '@/hooks/email-builder/useSaveKey';
import { useLeaveWarning } from '@/hooks/useLeaveWarning';
import { keepBlocks } from '@/lib/email-builder/kept-blocks';
import type { EmailDocument } from '@/lib/email-builder/types';
import { withUsedVariables } from '@/lib/templates/placeholders';
import { cn } from '@/lib/utils';
import type { TemplateVariable } from '@/types';
import { startingDevice, type Device } from '../builder-context';
import type { EditorPage, EmailEditorHandle } from '../editor-page';
import { BuilderHeader, type BuilderMode } from '../header/BuilderHeader';
import { PreviewFrame } from '../preview/PreviewFrame';
import { CodeEditor, type CodeEditorHandle } from './CodeEditor';
import { HtmlTools } from './HtmlTools';

interface HtmlEditorProps {
  saved: string;
  /** Unsaved HTML to begin with, in place of what is saved. */
  start?: string;
  variables: TemplateVariable[];
  page: EditorPage;
  subjectChanged: boolean;
  /** Blocks to go back to. They are saved beside the HTML, which cannot be carried over to them. */
  blocks?: EmailDocument;
  onUseBlocks: (code: string) => void;
}

/** For people who write their own HTML: the code, with the email beside it. */
export const HtmlEditor = forwardRef<EmailEditorHandle, HtmlEditorProps>(function HtmlEditor({ saved, start, variables, page, subjectChanged, blocks, onUseBlocks }, ref) {
  const { code, setCode, revision, handOver, unsaved: codeChanged } = useHtmlDocument(saved, start);
  const codeRef = useRef<CodeEditorHandle>(null);
  const [history, setHistory] = useState({ canUndo: false, canRedo: false });
  const [mode, setMode] = useState<BuilderMode>('edit');
  const [device, setDevice] = useState<Device>(startingDevice);
  const [asking, setAsking] = useState(false);

  const known = useMemo(() => withUsedVariables(variables, `${page.subject} ${code}`), [variables, page.subject, code]);
  const preview = useHtmlPreview(code, page.subject, known);
  const empty = !code.trim();
  const unsaved = codeChanged || subjectChanged;

  useSaveKey(() => { if (!empty && !page.saving) page.onSave(); });
  useLeaveWarning(unsaved);
  useImperativeHandle(ref, () => ({ isEmpty: () => empty, exportDesign: async () => ({ html: handOver(), design: blocks ? keepBlocks(blocks) : null }) }), [handOver, empty, blocks]);

  const menu = [...page.menu, { label: 'Use blocks instead', icon: LayoutTemplate, onSelect: () => (blocks ? setAsking(true) : onUseBlocks(code)) }];

  return (
    <>
      <BuilderHeader
        page={{ ...page, menu }}
        unsaved={unsaved}
        canSave={!empty}
        mode={mode}
        onModeChange={setMode}
        tools={{ ...history, undo: () => codeRef.current?.undo(), redo: () => codeRef.current?.redo(), device, onDeviceChange: setDevice }}
      />
      <main className="flex min-h-0 flex-1 bg-[#F4F4F3] dark:bg-background">
        {/* It stays in place behind the preview, so the caret and undo are kept. */}
        <div className={cn('min-w-0 flex-1 p-3 lg:pr-0', mode === 'preview' && 'hidden')}>
          <div className={cn(TRAY, 'flex h-full flex-col overflow-hidden')}>
            <HtmlTools code={code} variables={known} onInsert={(text) => codeRef.current?.insert(text)} />
            <CodeEditor key={revision} ref={codeRef} initial={code} label="Email HTML" className="flex-1" onChange={(next, depth) => { setCode(next); setHistory(depth); }} />
          </div>
        </div>
        <div className={cn('relative min-w-0 flex-1', mode === 'edit' && 'hidden lg:block')}>
          <PreviewFrame device={device} subject={preview.subject} html={preview.html} />
        </div>
      </main>
      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        title="Go back to blocks?"
        description="Your blocks come back as they were. What you changed in the HTML is lost."
        confirmLabel="Use blocks"
        onConfirm={() => onUseBlocks('')}
      />
    </>
  );
});
