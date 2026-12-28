import { Plus, SlidersHorizontal } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { cn } from '@/lib/utils';
import { FLOATING_BAR } from './ToolButton';

export type Sheet = 'library' | 'settings' | null;

/** On small screens the side panels are sheets. These buttons open and close them. */
export function SheetBar({ sheet, onChange }: { sheet: Sheet; onChange: (sheet: Sheet) => void }) {
  const toggle = (next: Sheet) => onChange(sheet === next ? null : next);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-30 flex justify-center xl:hidden">
      <div className={cn(FLOATING_BAR, 'pointer-events-auto')}>
        <PillButton icon={Plus} aria-pressed={sheet === 'library'} onClick={() => toggle('library')}>Add</PillButton>
        <PillButton icon={SlidersHorizontal} aria-pressed={sheet === 'settings'} onClick={() => toggle('settings')}>Settings</PillButton>
      </div>
    </div>
  );
}
