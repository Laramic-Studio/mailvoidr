import { themeAt } from '@/lib/email-builder/tree';
import type { Block } from '@/lib/email-builder/types';
import { partsOf } from '../blocks';
import { useBuilder } from '../builder-context';
import { ColumnsSettings } from './ColumnsSettings';
import { SliderField } from './SliderField';

/** The settings of the selected block: its own, then the space around it. */
export function BlockSettings({ block }: { block: Block }) {
  const { doc, patch } = useBuilder();
  const set = (values: Partial<Block>) => patch(block.id, values);
  const Settings = block.type === 'columns' ? null : partsOf(block.type).Settings;

  return (
    <>
      {block.type === 'columns' ? <ColumnsSettings block={block} theme={doc.theme} set={set} /> : <Settings block={block} theme={themeAt(doc, block.id)} set={set} />}
      {block.type !== 'spacer' && <SliderField label="Space around" value={block.space} min={0} max={80} onChange={(space) => set({ space })} />}
    </>
  );
}
