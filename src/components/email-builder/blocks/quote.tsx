import { TextField } from '@/components/avara/TextField';
import { muted } from '@/lib/email-builder/theme';
import { EditableText } from '../canvas/EditableText';
import type { BlockParts } from './contract';

export const quote: BlockParts<'quote'> = {
  label: 'Quote',
  View: ({ block, theme, editing }) => (
    <div style={{ borderLeft: `3px solid ${theme.accent}`, padding: '2px 0 2px 18px', color: theme.text, fontSize: 18, lineHeight: 1.5 }}>
      {editing
        ? <EditableText label="Quote" placeholder="What they said" value={block.text} autoFocus={editing.focused} onChange={(text) => editing.onChange({ text })} onEnter={editing.onEnter} onEraseEmpty={editing.onEraseEmpty} />
        : block.text}
      {block.author && <div style={{ marginTop: 8, fontSize: 14, color: muted(theme) }}>{block.author}</div>}
    </div>
  ),
  Settings: ({ block, set }) => <TextField label="Who said it" placeholder="Name, company" value={block.author} onChange={(author) => set({ author })} />,
};
