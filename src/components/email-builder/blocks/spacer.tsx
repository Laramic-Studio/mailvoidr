import { SliderField } from '../settings/SliderField';
import type { BlockParts } from './contract';

export const spacer: BlockParts<'spacer'> = {
  label: 'Space',
  View: ({ block }) => <div style={{ height: block.height }} />,
  Settings: ({ block, set }) => <SliderField label="Height" value={block.height} min={4} max={160} onChange={(height) => set({ height })} />,
};
