import { TextField } from '@/components/avara/TextField';
import { ImagePlaceholder } from '../canvas/ImagePlaceholder';
import { AlignField } from '../settings/AlignField';
import { ImageField } from '../settings/ImageField';
import { LinkField } from '../settings/LinkField';
import { SliderField } from '../settings/SliderField';
import { ALIGN_MARGIN, type BlockParts } from './contract';

export const image: BlockParts<'image'> = {
  label: 'Image',
  View: ({ block, theme, editing }) => {
    const style = { width: `${block.width}%`, borderRadius: block.radius, margin: ALIGN_MARGIN[block.align] };
    return block.src
      ? <img src={block.src} alt={block.alt} draggable={false} className="block" style={style} />
      : <ImagePlaceholder theme={theme} style={style} onUploaded={editing && ((src) => editing.onChange({ src }))} />;
  },
  Settings: ({ block, set }) => (
    <>
      <ImageField value={block.src} onChange={(src) => set({ src })} />
      <TextField label="Description" placeholder="What the image shows" value={block.alt} onChange={(alt) => set({ alt })} note="Read aloud, and shown when images are blocked." />
      <LinkField value={block.href} onChange={(href) => set({ href })} />
      <SliderField label="Width" unit="%" value={block.width} min={10} max={100} onChange={(width) => set({ width })} />
      <SliderField label="Corners" value={block.radius} min={0} max={32} onChange={(radius) => set({ radius })} />
      <AlignField value={block.align} onChange={(align) => set({ align })} />
    </>
  ),
};
