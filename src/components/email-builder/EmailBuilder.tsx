import { forwardRef, useImperativeHandle, useMemo, useState } from 'react';
import { CodeXml } from 'lucide-react';
import { useBlockDrag } from '@/hooks/email-builder/useBlockDrag';
import { useBuilderKeys } from '@/hooks/email-builder/useBuilderKeys';
import { useEmailBuilder } from '@/hooks/email-builder/useEmailBuilder';
import { useSaveKey } from '@/hooks/email-builder/useSaveKey';
import { useLeaveWarning } from '@/hooks/useLeaveWarning';
import { compileEmail } from '@/lib/email-builder/compile';
import type { EmailDocument } from '@/lib/email-builder/types';
import { withUsedVariables } from '@/lib/templates/placeholders';
import type { TemplateDesign, TemplateVariable } from '@/types';
import { DragGhost } from './DragGhost';
import { SheetBar, type Sheet } from './SheetBar';
import { BuilderContext, startingDevice, type Device } from './builder-context';
import { BlockToolbar } from './canvas/BlockToolbar';
import { BuilderCanvas } from './canvas/BuilderCanvas';
import { StarterPicker } from './canvas/StarterPicker';
import type { EditorPage, EmailEditorHandle } from './editor-page';
import { BuilderHeader, type BuilderMode } from './header/BuilderHeader';
import { TurnIntoHtmlDialog } from './header/TurnIntoHtmlDialog';
import { sidePanel } from './layout';
import { LibraryPanel } from './library/LibraryPanel';
import { PreviewPane } from './preview/PreviewPane';
import { SettingsPanel } from './settings/SettingsPanel';

interface EmailBuilderProps {
  design?: TemplateDesign | null;
  /** Unsaved blocks to begin with, in place of the saved design. */
  start?: EmailDocument;
  variables: TemplateVariable[];
  page: EditorPage;
  /** The subject on screen differs from the saved one. */
  subjectChanged: boolean;
  /** Asks for variables that a starter uses. Without it, only starters that fit `variables` are offered. */
  onNeedVariables?: (variables: TemplateVariable[]) => void;
  hasHtml: boolean;
  onWriteHtml: () => void;
  onTurnIntoHtml: (doc: EmailDocument, html: string) => void;
}

/** An email made of blocks: the canvas, the panels beside it and the bar on top. */
export const EmailBuilder = forwardRef<EmailEditorHandle, EmailBuilderProps>(function EmailBuilder({ design, start, variables, page, subjectChanged, onNeedVariables, hasHtml, onWriteHtml, onTurnIntoHtml }, ref) {
  const builder = useEmailBuilder(design, start);
  const drag = useBlockDrag((item, place) => {
    if (item.id) builder.move(item.id, place);
    else if (item.create) builder.insert(item.create(), place);
  });
  const [mode, setMode] = useState<BuilderMode>('edit');
  const [device, setDevice] = useState<Device>(startingDevice);
  const [turning, setTurning] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);

  const { doc, selected, handOver } = builder;
  const empty = doc.blocks.length === 0;
  /** Typing a new {{variable}} is enough to use it. Saving adds it to the template. */
  const known = useMemo(() => withUsedVariables(variables, `${page.subject} ${JSON.stringify(doc)}`), [variables, page.subject, doc]);
  const unsaved = builder.unsaved || subjectChanged;

  /** The email as it goes into HTML. */
  const outgoing = (current: EmailDocument) => (page.keepsPreviewText ? { ...current, previewText: '' } : current);

  useBuilderKeys(builder);
  useSaveKey(() => { if (!empty && !page.saving) page.onSave(); });
  useLeaveWarning(unsaved);
  useImperativeHandle(ref, () => ({
    isEmpty: () => empty,
    exportDesign: async () => {
      const current = handOver();
      return { html: await compileEmail(outgoing(current)), design: current as unknown as TemplateDesign };
    },
  }));

  const changeMode = (next: BuilderMode) => {
    builder.select(null);
    setSheet(null);
    setMode(next);
  };

  const menu = empty ? page.menu : [...page.menu, { label: 'Edit as HTML', icon: CodeXml, onSelect: () => setTurning(true) }];

  return (
    <BuilderContext.Provider value={{ ...builder, drag, device, variables: known }}>
      <BuilderHeader page={{ ...page, menu }} unsaved={unsaved} canSave={!empty} mode={mode} onModeChange={changeMode} tools={{ ...builder, device, onDeviceChange: setDevice }} />
      <TurnIntoHtmlDialog open={turning} onClose={() => setTurning(false)} onConfirm={async () => onTurnIntoHtml(doc, await compileEmail(outgoing(doc)))} />
      {empty && <main className="relative min-h-0 flex-1"><StarterPicker hasHtml={hasHtml} onWriteHtml={onWriteHtml} onlyVariables={onNeedVariables ? undefined : variables} onStart={(next, needed) => { onNeedVariables?.(needed); builder.load(next); }} /></main>}
      {!empty && mode === 'preview' && <main className="relative min-h-0 flex-1"><PreviewPane subject={page.subject} /></main>}
      {!empty && mode === 'edit' && (
        // The colour sits here, not on the scrolling canvas, where Chrome repaints a fading background only in part.
        <main className="relative min-h-0 flex-1 overflow-hidden transition-colors duration-500" style={{ background: doc.theme.background }}>
          <BuilderCanvas />
          {selected && !drag.dragging && <BlockToolbar key={selected.id} block={selected} />}
          <aside aria-label="Add to the email" className={sidePanel('left', sheet === 'library')}><LibraryPanel onAdded={() => setSheet(null)} /></aside>
          <aside aria-label="Settings" className={sidePanel('right', sheet === 'settings')}><SettingsPanel /></aside>
          <SheetBar sheet={sheet} onChange={setSheet} />
          <DragGhost dragging={drag.dragging} />
        </main>
      )}
    </BuilderContext.Provider>
  );
});
