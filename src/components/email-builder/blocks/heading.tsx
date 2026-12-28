import type { CSSProperties } from 'react';
import { EditableText } from '../canvas/EditableText';
import { AlignField } from '../settings/AlignField';
import { ColorField } from '../settings/ColorField';
import { SliderField } from '../settings/SliderField';
import type { BlockParts } from './contract';

export const heading: BlockParts<'heading'> = {
  label: 'Heading',
  View: ({ block, theme, editing }) => {
    const style: CSSProperties = { fontSize: block.size, lineHeight: 1.2, fontWeight: 700, textAlign: block.align, color: block.color || theme.text };
    if (!editing) return <div style={style}>{block.text}</div>;
    return (
      <EditableText
        label="Heading"
        placeholder="Heading"
        value={block.text}
        style={style}
        autoFocus={editing.focused}
        onChange={(text) => editing.onChange({ text })}
        onEnter={editing.onEnter}
        onSlash={editing.onSlash}
        onEraseEmpty={editing.onEraseEmpty}
      />
    );
  },
  Settings: ({ block, theme, set }) => (
    <>
      <SliderField label="Size" value={block.size} min={16} max={56} onChange={(size) => set({ size })} />
      <AlignField value={block.align} onChange={(align) => set({ align })} />
      <ColorField label="Colour" value={block.color} fallback={theme.text} onChange={(color) => set({ color })} />
    </>
  ),
};
