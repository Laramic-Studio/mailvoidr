import { escapeHtml, hrefAttribute } from '../sanitize';
import { padding, type BlockSpec } from './spec';

/** The still picture YouTube keeps for a video, or '' for any other address. */
export function youtubeStill(href: string): string {
  const id = href.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/)?.[1];
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : '';
}

/** Inboxes cannot play video, so this is a still picture and a link to watch it. */
export const video: BlockSpec<'video'> = {
  defaults: () => ({ href: '', src: '', label: 'Watch the video', radius: 8 }),
  toMjml: (block, context) => {
    const href = hrefAttribute(block.href);
    if (!href) return '';
    const { theme, side, width } = context;
    const still = block.src
      ? `<mj-image padding="${block.space}px ${side}px 0" src="${escapeHtml(block.src)}" alt="${escapeHtml(block.label)}" width="${width}px" border-radius="${block.radius}px"${href} />`
      : '';
    return `${still}<mj-text ${padding(block, context)} align="center" font-size="16px" font-weight="600"><a${href} style="color:${theme.accent};text-decoration:none;">&#9654;&nbsp; ${escapeHtml(block.label)}</a></mj-text>`;
  },
};
