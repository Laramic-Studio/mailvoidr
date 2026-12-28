import { escapeHtml, hrefAttribute } from '../sanitize';
import { padding, type BlockSpec } from './spec';

export const image: BlockSpec<'image'> = {
  defaults: () => ({ src: '', alt: '', href: '', width: 100, radius: 8, align: 'center' }),
  toMjml: (block, context) =>
    block.src
      ? `<mj-image ${padding(block, context)} align="${block.align}" src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" width="${Math.round((context.width * block.width) / 100)}px" border-radius="${block.radius}px"${hrefAttribute(block.href)} />`
      : '',
};
