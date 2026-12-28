import type { CSSProperties } from 'react';
import { TextField } from '@/components/avara/TextField';
import { SwitchRow } from '@/components/signup-forms/SwitchRow';
import { readableOn } from '@/lib/email-builder/color';
import { cornerOf } from '@/lib/email-builder/theme';
import { EditableText } from '../canvas/EditableText';
import { AlignField } from '../settings/AlignField';
import { ColorField } from '../settings/ColorField';
import { LinkField } from '../settings/LinkField';
import { SliderField } from '../settings/SliderField';
import { ALIGN_MARGIN, type BlockParts } from './contract';

export const button: BlockParts<'button'> = {
  label: 'Button',
  View: ({ block, theme, editing }) => {
    const color = block.color || theme.accent;
    const style: CSSProperties = {
      display: block.wide ? 'block' : 'table', width: block.wide ? `${block.width}%` : undefined, margin: ALIGN_MARGIN[block.align], borderRadius: block.radius ?? cornerOf(theme),
      background: color, color: readableOn(color), fontSize: 16, lineHeight: 1.2, fontWeight: 600, textAlign: 'center',
    };
    // On the words, not around them, so that a click anywhere on the button starts typing.
    const inner: CSSProperties = { padding: '14px 26px' };
    return (
      <div style={style}>
        {editing
          ? <EditableText className="min-w-24" style={inner} label="Button text" placeholder="Button" value={block.label} autoFocus={editing.focused} onChange={(label) => editing.onChange({ label })} />
          : <div style={inner}>{block.label}</div>}
      </div>
    );
  },
  Settings: ({ block, theme, set }) => (
    <>
      <TextField label="Text" placeholder="Button" value={block.label} onChange={(label) => set({ label })} />
      <LinkField value={block.href} onChange={(href) => set({ href })} />
      <AlignField value={block.align} onChange={(align) => set({ align })} />
      <ColorField label="Colour" value={block.color} fallback={theme.accent} onChange={(color) => set({ color })} />
      <SliderField label="Corners" value={block.radius ?? cornerOf(theme)} min={0} max={32} onChange={(radius) => set({ radius: radius === cornerOf(theme) ? null : radius })} />
      <SwitchRow label="Fit the text" checked={!block.wide} onChange={(fits) => set({ wide: !fits })} />
      {block.wide && <SliderField label="Width" unit="%" value={block.width} min={20} max={100} onChange={(width) => set({ width })} />}
    </>
  ),
};
