import { Eye, Monitor, Pencil, Redo2, Smartphone, Undo2 } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { PillTabs } from '@/components/avara/PillTabs';
import { WELL } from '@/components/avara/styles';
import { cn } from '@/lib/utils';
import { ToolButton } from '../ToolButton';
import type { Device } from '../builder-context';
import type { EditorPage } from '../editor-page';
import { BackButton } from './BackButton';
import { HeaderMenu } from './HeaderMenu';
import { SaveStatus } from './SaveStatus';

export type BuilderMode = 'edit' | 'preview';

const MODES = [
  { value: 'edit', label: 'Edit', icon: <Pencil className="h-3.5 w-3.5" /> },
  { value: 'preview', label: 'Preview', icon: <Eye className="h-3.5 w-3.5" /> },
];

interface BuilderHeaderProps {
  page: EditorPage;
  unsaved: boolean;
  /** False while there is no email yet. */
  canSave: boolean;
  mode: BuilderMode;
  onModeChange: (mode: BuilderMode) => void;
  tools: {
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    device: Device;
    onDeviceChange: (device: Device) => void;
  };
}

/** The bar at the top: where you are, how you look at the email, and saving it. */
export function BuilderHeader({ page, unsaved, canSave, mode, onModeChange, tools }: BuilderHeaderProps) {
  const { undo, redo, canUndo, canRedo, device, onDeviceChange } = tools;

  return (
    <header className="relative z-40 grid shrink-0 grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 border-b border-border bg-background px-3 py-2 md:grid-cols-[1fr_auto_1fr]">
      <div className="flex min-w-0 items-center gap-2">
        <BackButton page={page} unsaved={unsaved} />
        <div className="min-w-0">
          <h1 className="truncate text-[14px] font-medium leading-tight tracking-tight">{page.name}</h1>
          {page.onEditSubject ? (
            <button type="button" onClick={page.onEditSubject} title="Edit the subject" className="block max-w-full truncate text-left text-[12px] text-muted-foreground decoration-foreground/30 underline-offset-4 hover:text-foreground hover:underline">
              {page.subject || 'Add a subject'}
            </button>
          ) : <p className="truncate text-[12px] text-muted-foreground">{page.subject || 'No subject yet'}</p>}
        </div>
      </div>

      <div className="order-last col-span-2 flex justify-center md:order-none md:col-span-1">
        {canSave && <PillTabs label="View" items={MODES} value={mode} onChange={(next) => onModeChange(next as BuilderMode)} testId="builder-mode" />}
      </div>

      <div className="flex items-center justify-end gap-1.5">
        <SaveStatus page={page} unsaved={unsaved} />
        {(canSave || canRedo) && (
          <div role="toolbar" aria-label="Editor tools" className={cn('hidden items-center rounded-full p-0.5 sm:flex', WELL)}>
            <ToolButton icon={Undo2} label="Undo" disabled={!canUndo || mode === 'preview'} onClick={undo} />
            <ToolButton icon={Redo2} label="Redo" disabled={!canRedo || mode === 'preview'} onClick={redo} />
            <span aria-hidden className="mx-0.5 h-4 w-px bg-border" />
            <ToolButton icon={Monitor} label="Computer view" active={device === 'desktop'} onClick={() => onDeviceChange('desktop')} />
            <ToolButton icon={Smartphone} label="Phone view" active={device === 'phone'} onClick={() => onDeviceChange('phone')} />
          </div>
        )}
        <HeaderMenu items={page.menu} />
        <PillButton primary busy={page.saving} disabled={page.saving || !canSave} onClick={page.onSave}>
          {page.saveLabel}
        </PillButton>
      </div>
    </header>
  );
}
