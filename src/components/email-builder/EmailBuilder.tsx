import { forwardRef, useImperativeHandle, useMemo, useState } from 'react';
import type { TemplateEmailEditorHandle } from '@/components/templates/TemplateEmailEditor';
import { useBlockDrag } from '@/hooks/email-builder/useBlockDrag';
import { useBuilderKeys } from '@/hooks/email-builder/useBuilderKeys';
import { useEmailBuilder } from '@/hooks/email-builder/useEmailBuilder';
import { useLeaveWarning } from '@/hooks/useLeaveWarning';
import { compileEmail } from '@/lib/email-builder/compile';
import { withUsedVariables } from '@/lib/templates/placeholders';
import type { TemplateDesign, TemplateVariable } from '@/types';
import { DragGhost } from './DragGhost';
import { SheetBar, type Sheet } from './SheetBar';
import { BuilderContext, type Device } from './builder-context';
import { BlockToolbar } from './canvas/BlockToolbar';
import { BuilderCanvas } from './canvas/BuilderCanvas';
import { StarterPicker } from './canvas/StarterPicker';
import { BuilderHeader, type BuilderMode, type TemplateActions } from './header/BuilderHeader';
import { sidePanel } from './layout';
import { LibraryPanel } from './library/LibraryPanel';
import { PreviewPane } from './preview/PreviewPane';
import { SettingsPanel } from './settings/SettingsPanel';

interface EmailBuilderProps {
  design?: TemplateDesign | null;
  variables: TemplateVariable[];
  template: TemplateActions;
  /** The subject on screen differs from the saved one. */
  subjectChanged: boolean;
  /** Asks for variables that a starter uses. */
  onNeedVariables: (variables: TemplateVariable[]) => void;
}

/**
 * MailVoidr's email editor. See README.md in this folder for a map of its parts.
 * The page saves by calling `exportDesign`, the same call the older Unlayer editor answers.
 */
const EmailBuilder = forwardRef<TemplateEmailEditorHandle, EmailBuilderProps>(function EmailBuilder({ design, variables, template, subjectChanged, onNeedVariables }, ref) {
  const builder = useEmailBuilder(design);
  const drag = useBlockDrag((item, place) => {
    if (item.id) builder.move(item.id, place);
    else if (item.create) builder.insert(item.create(), place);
  });
  const [mode, setMode] = useState<BuilderMode>('edit');
  const [device, setDevice] = useState<Device>(() => (window.innerWidth < 640 ? 'phone' : 'desktop'));
  const [sheet, setSheet] = useState<Sheet>(null);

  const { doc, selected, handOver } = builder;
  const empty = doc.blocks.length === 0;
  /** Typing a new {{variable}} is enough to use it. Saving adds it to the template. */
  const known = useMemo(() => withUsedVariables(variables, `${template.subject} ${JSON.stringify(doc)}`), [variables, template.subject, doc]);
  const unsaved = builder.unsaved || subjectChanged;

  useBuilderKeys(builder, () => { if (!empty && !template.saving) template.onSave(); });
  useLeaveWarning(unsaved);
  useImperativeHandle(ref, () => ({
    isReady: () => true,
    exportDesign: async () => {
      const current = handOver();
      return { html: await compileEmail(current), design: current as unknown as TemplateDesign };
    },
  }), [handOver]);

  const changeMode = (next: BuilderMode) => {
    builder.select(null);
    setSheet(null);
    setMode(next);
  };

  return (
    <BuilderContext.Provider value={{ ...builder, drag, device, variables: known }}>
      <BuilderHeader template={template} unsaved={unsaved} empty={empty} mode={mode} onModeChange={changeMode} onDeviceChange={setDevice} />
      {empty && <main className="relative min-h-0 flex-1"><StarterPicker replacesHtml={template.isHtmlOnly} onStart={(next, needed) => { onNeedVariables(needed); builder.load(next); }} /></main>}
      {!empty && mode === 'preview' && <main className="relative min-h-0 flex-1"><PreviewPane subject={template.subject} /></main>}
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

export default EmailBuilder;
