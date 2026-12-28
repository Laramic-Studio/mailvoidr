import type { CSSProperties } from 'react';
import { EditableText, RICH_TEXT } from '../canvas/EditableText';
import { AlignField } from '../settings/AlignField';
import { ColorField } from '../settings/ColorField';
import { SliderField } from '../settings/SliderField';
import type { BlockParts } from './contract';

export const text: BlockParts<'text'> = {
  label: 'Text',
  View: ({ block, theme, editing }) => {
    const style: CSSProperties = { fontSize: block.size, lineHeight: 1.6, textAlign: block.align, color: block.color || theme.text };
    // `html` is safe here: it only ever comes from sanitizeRichText or from our own ready-made blocks.
    if (!editing) return <div className={RICH_TEXT} style={style} dangerouslySetInnerHTML={{ __html: block.html }} />;
    return (
      <EditableText
        rich
        label="Text"
        placeholder="Write, or type / for more"
        value={block.html}
        style={style}
        autoFocus={editing.focused}
        onChange={(html) => editing.onChange({ html })}
        onSlash={editing.onSlash}
        onEraseEmpty={editing.onEraseEmpty}
      />
    );
  },
  Settings: ({ block, theme, set }) => (
    <>
      <SliderField label="Size" value={block.size} min={12} max={24} onChange={(size) => set({ size })} />
      <AlignField value={block.align} onChange={(align) => set({ align })} />
      <ColorField label="Colour" value={block.color} fallback={theme.text} onChange={(color) => set({ color })} />
    </>
  ),
};
