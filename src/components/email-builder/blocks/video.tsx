import { TextField } from '@/components/avara/TextField';
import { youtubeStill } from '@/lib/email-builder/blocks/video';
import { ImagePlaceholder } from '../canvas/ImagePlaceholder';
import { ImageField } from '../settings/ImageField';
import { LinkField } from '../settings/LinkField';
import { SliderField } from '../settings/SliderField';
import type { BlockParts } from './contract';

export const video: BlockParts<'video'> = {
  label: 'Video',
  View: ({ block, theme, editing }) => (
    <div>
      {block.src
        ? <img src={block.src} alt="" draggable={false} className="block w-full" style={{ borderRadius: block.radius }} />
        : <ImagePlaceholder theme={theme} style={{ borderRadius: block.radius }} onUploaded={editing && ((src) => editing.onChange({ src }))} />}
      <div style={{ paddingTop: block.space, textAlign: 'center', color: theme.accent, fontSize: 16, lineHeight: 1, fontWeight: 600 }}>▶&nbsp; {block.label}</div>
    </div>
  ),
  Settings: ({ block, set }) => {
    /** A YouTube link brings its own picture, unless another one was chosen. */
    const setLink = (href: string) => {
      const ownPicture = block.src !== '' && block.src !== youtubeStill(block.href);
      set(ownPicture ? { href } : { href, src: youtubeStill(href) });
    };
    return (
      <>
        <LinkField label="Video link" value={block.href} onChange={setLink} note="Inboxes can't play video, so this opens it. Without a link the block is not sent." />
        <TextField label="Text" value={block.label} onChange={(label) => set({ label })} />
        <ImageField label="Picture" value={block.src} onChange={(src) => set({ src })} />
        <SliderField label="Corners" value={block.radius} min={0} max={32} onChange={(radius) => set({ radius })} />
      </>
    );
  },
};
