import { Eye, Monitor, Pencil, Redo2, Smartphone, Undo2 } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { PillTabs } from '@/components/avara/PillTabs';
import { WELL } from '@/components/avara/styles';
import { cn } from '@/lib/utils';
import { ToolButton } from '../ToolButton';
import { useBuilder, type Device } from '../builder-context';
import { BackButton } from './BackButton';
import { HeaderMenu } from './HeaderMenu';
import { SaveStatus } from './SaveStatus';

export type BuilderMode = 'edit' | 'preview';

/** What the page around the editor knows and can do. */
export interface TemplateActions {
  name: string;
  subject: string;
  /** An older version is on screen, so saving makes it the newest one. */
  isOlderVersion: boolean;
  /** It was never saved. */
  isNew: boolean;
  /** It was written as HTML, which this editor cannot open. */
  isHtmlOnly: boolean;
  saving: boolean;
  onSave: () => void;
  onEditSubject: () => void;
  onOpenDetails: () => void;
  onOpenVersions: () => void;
}

const MODES = [
  { value: 'edit', label: 'Edit', icon: <Pencil className="h-3.5 w-3.5" /> },
  { value: 'preview', label: 'Preview', icon: <Eye className="h-3.5 w-3.5" /> },
];

interface BuilderHeaderProps {
  template: TemplateActions;
  unsaved: boolean;
  /** Nothing to edit or preview yet. */
  empty: boolean;
  mode: BuilderMode;
  onModeChange: (mode: BuilderMode) => void;
  onDeviceChange: (device: Device) => void;
}

/** The bar at the top: where you are, how you look at the email, and saving it. */
export function BuilderHeader({ template, unsaved, empty, mode, onModeChange, onDeviceChange }: BuilderHeaderProps) {
  const { undo, redo, canUndo, canRedo, device } = useBuilder();

  return (
    <header className="relative z-40 grid shrink-0 grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 border-b border-border bg-background px-3 py-2 md:grid-cols-[1fr_auto_1fr]">
      <div className="flex min-w-0 items-center gap-2">
        <BackButton unsaved={unsaved} />
        <div className="min-w-0">
          <h1 className="truncate text-[14px] font-medium leading-tight tracking-tight">{template.name}</h1>
          <button type="button" onClick={template.onEditSubject} title="Edit the subject" className="block max-w-full truncate text-left text-[12px] text-muted-foreground decoration-foreground/30 underline-offset-4 hover:text-foreground hover:underline">
            {template.subject || 'Add a subject'}
          </button>
        </div>
      </div>

      <div className="order-last col-span-2 flex justify-center md:order-none md:col-span-1">
        {!empty && <PillTabs label="View" items={MODES} value={mode} onChange={(next) => onModeChange(next as BuilderMode)} testId="builder-mode" />}
      </div>

      <div className="flex items-center justify-end gap-1.5">
        <SaveStatus template={template} unsaved={unsaved} />
        {(!empty || canRedo) && (
          <div role="toolbar" aria-label="Editor tools" className={cn('hidden items-center rounded-full p-0.5 sm:flex', WELL)}>
            <ToolButton icon={Undo2} label="Undo" disabled={!canUndo || mode === 'preview'} onClick={undo} />
            <ToolButton icon={Redo2} label="Redo" disabled={!canRedo || mode === 'preview'} onClick={redo} />
            <span aria-hidden className="mx-0.5 h-4 w-px bg-border" />
            <ToolButton icon={Monitor} label="Computer view" active={device === 'desktop'} onClick={() => onDeviceChange('desktop')} />
            <ToolButton icon={Smartphone} label="Phone view" active={device === 'phone'} onClick={() => onDeviceChange('phone')} />
          </div>
        )}
        <HeaderMenu template={template} />
        <PillButton primary busy={template.saving} disabled={template.saving || empty} onClick={template.onSave}>
          {template.isOlderVersion ? 'Restore' : 'Save'}
        </PillButton>
      </div>
    </header>
  );
}
