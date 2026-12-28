import { TextField } from '@/components/avara/TextField';
import { hairline } from '@/lib/email-builder/theme';
import { ColorField } from '../settings/ColorField';
import { SliderField } from '../settings/SliderField';
import type { BlockParts } from './contract';

export const progress: BlockParts<'progress'> = {
  label: 'Progress',
  View: ({ block, theme }) => (
    <div style={{ color: theme.text, fontSize: 15, lineHeight: 1.5 }}>
      <div className="flex justify-between gap-4"><span>{block.label}</span><b>{block.percent}%</b></div>
      <div className="mt-2 h-2 overflow-hidden" style={{ borderRadius: 4, background: hairline(theme) }}>
        <div className="h-full" style={{ width: `${block.percent}%`, background: block.color || theme.accent }} />
      </div>
    </div>
  ),
  Settings: ({ block, theme, set }) => (
    <>
      <TextField label="Text" value={block.label} onChange={(label) => set({ label })} />
      <SliderField label="Done" unit="%" value={block.percent} min={0} max={100} onChange={(percent) => set({ percent })} />
      <ColorField label="Colour" value={block.color} fallback={theme.accent} onChange={(color) => set({ color })} />
    </>
  ),
};
