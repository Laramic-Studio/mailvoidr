import { hairline } from '@/lib/email-builder/theme';
import { ColorField } from '../settings/ColorField';
import type { BlockParts } from './contract';

export const divider: BlockParts<'divider'> = {
  label: 'Divider',
  View: ({ block, theme }) => <div style={{ borderTop: `1px solid ${block.color || hairline(theme)}` }} />,
  Settings: ({ block, theme, set }) => <ColorField label="Colour" value={block.color} fallback={hairline(theme)} onChange={(color) => set({ color })} />,
};
