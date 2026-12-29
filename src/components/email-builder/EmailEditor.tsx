import { forwardRef, lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { isBuilderDesign } from '@/lib/email-builder/design';
import { HTML_START } from '@/lib/email-builder/html';
import { keptBlocksOf } from '@/lib/email-builder/kept-blocks';
import { parseDocument } from '@/lib/email-builder/parse';
import type { EmailDocument } from '@/lib/email-builder/types';
import type { TemplateDesign, TemplateVariable } from '@/types';
import { EmailBuilder } from './EmailBuilder';
import type { EditorPage, EmailEditorHandle } from './editor-page';

/** Fetched when someone opens HTML, because the code editor is large. */
const HtmlEditor = lazy(() => import('./html/HtmlEditor').then((file) => ({ default: file.HtmlEditor })));

type Kind = 'blocks' | 'html';

interface EmailEditorProps {
  /** What is saved: a design made of blocks, or HTML someone wrote with the blocks it had before. */
  design?: TemplateDesign | null;
  html?: string;
  variables: TemplateVariable[];
  page: EditorPage;
  /** Opens this way, whatever is saved. */
  startWith?: Kind;
  /** The subject on screen differs from the saved one. */
  subjectChanged?: boolean;
  /** Asks for variables that a starter uses. Without it, only starters that fit `variables` are offered. */
  onNeedVariables?: (variables: TemplateVariable[]) => void;
}

/**
 * MailVoidr's email editor. An email is made of blocks or written as HTML, and this switches between the two.
 * The page around it saves by calling `exportDesign`. See README.md in this folder.
 */
const EmailEditor = forwardRef<EmailEditorHandle, EmailEditorProps>(function EmailEditor({ design, html = '', startWith, subjectChanged = false, onNeedVariables, ...shared }, ref) {
  const hasSavedBlocks = isBuilderDesign(design);
  const savedHtml = hasSavedBlocks ? '' : html;
  const savedKind: Kind = savedHtml.trim() ? 'html' : 'blocks';
  const [kind, setKind] = useState<Kind>(startWith ?? savedKind);
  /** Work carried from one kind to the other, not saved yet. */
  const [startHtml, setStartHtml] = useState(savedHtml.trim() ? undefined : HTML_START);
  const [startBlocks, setStartBlocks] = useState<EmailDocument>();
  /** What someone writing HTML can go back to. */
  const savedBlocks = useMemo(() => (hasSavedBlocks ? parseDocument(design) : keptBlocksOf(design)), [hasSavedBlocks, design]);
  const blocks = startBlocks ?? savedBlocks;
  const [shown, setShown] = useState({ design, savedHtml });

  // Another version was opened, or this one was saved: show it as what it is.
  useEffect(() => {
    if (shown.design === design && shown.savedHtml === savedHtml) return;
    setShown({ design, savedHtml });
    setKind(savedKind);
    setStartHtml(savedHtml.trim() ? undefined : HTML_START);
    setStartBlocks(undefined);
  }, [shown, design, savedHtml, savedKind]);

  if (kind === 'html') {
    return (
      <Suspense fallback={<Loader2 aria-label="Opening the HTML" className="m-auto h-4 w-4 animate-spin text-muted-foreground" />}>
        <HtmlEditor
          ref={ref}
          {...shared}
          saved={savedHtml}
          start={startHtml}
          subjectChanged={subjectChanged}
          blocks={blocks}
          onUseBlocks={(code) => { setStartHtml(code || HTML_START); setKind('blocks'); }}
        />
      </Suspense>
    );
  }

  return (
    <EmailBuilder
      ref={ref}
      {...shared}
      design={design}
      start={startBlocks ?? (hasSavedBlocks ? undefined : savedBlocks)}
      subjectChanged={subjectChanged}
      onNeedVariables={onNeedVariables}
      hasHtml={startHtml !== HTML_START}
      onWriteHtml={() => setKind('html')}
      onTurnIntoHtml={(doc, made) => {
        setStartBlocks(doc);
        setStartHtml(made);
        setKind('html');
      }}
    />
  );
});

export default EmailEditor;
