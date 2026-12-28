import { PillTabs } from '@/components/avara/PillTabs';
import { FOCUS } from '@/components/avara/styles';
import { SwitchRow } from '@/components/signup-forms/SwitchRow';
import { backgroundColor } from '@/lib/email-builder/theme';
import { relayout } from '@/lib/email-builder/tree';
import type { BoxBackground, ColumnLayout, ColumnsBlock, EmailTheme } from '@/lib/email-builder/types';
import { cn } from '@/lib/utils';
import { ColorField } from './ColorField';

const LAYOUTS: { value: ColumnLayout; label: string }[] = [
  { value: '100', label: '1' },
  { value: '50-50', label: '2' },
  { value: '33-67', label: '1:2' },
  { value: '67-33', label: '2:1' },
  { value: '33-33-33', label: '3' },
  { value: '25-25-25-25', label: '4' },
];

const BACKGROUNDS: { value: BoxBackground; label: string }[] = [{ value: '', label: 'None' }, { value: 'soft', label: 'Soft' }, { value: 'strong', label: 'Strong' }];

/** Column shape and background. */
export function ColumnsSettings({ block, theme, set }: { block: ColumnsBlock; theme: EmailTheme; set: (values: Partial<ColumnsBlock>) => void }) {
  return (
    <>
      <div>
        <p className="mb-1.5 text-[13px]">Columns</p>
        <PillTabs fullWidth label="Columns" items={LAYOUTS} value={block.layout} onChange={(layout) => set(relayout(block, layout as ColumnLayout))} />
      </div>
      <div>
        <p className="mb-1.5 text-[13px]">Background</p>
        <div role="group" aria-label="Background" className="grid grid-cols-3 gap-1.5">
          {BACKGROUNDS.map(({ value, label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={block.background === value}
              onClick={() => set({ background: value })}
              className={cn('rounded-[1.1rem] p-1 pb-1.5 text-center text-[12px] ring-1 ring-border transition-shadow duration-300 hover:ring-foreground/30', FOCUS, block.background === value && 'ring-2 ring-foreground hover:ring-foreground')}
            >
              <span className="mb-1.5 block h-9 rounded-[0.85rem] ring-1 ring-inset ring-black/[0.06]" style={{ background: backgroundColor(theme, value) || theme.surface }} />
              {label}
            </button>
          ))}
        </div>
      </div>
      <ColorField label="Own colour" value={block.background.startsWith('#') ? block.background : ''} fallback={backgroundColor(theme, block.background) || theme.surface} onChange={(background) => set({ background: background as BoxBackground })} />
      {block.background && <SwitchRow label="Edge to edge" checked={block.bleed} onChange={(bleed) => set({ bleed })} />}
    </>
  );
}
