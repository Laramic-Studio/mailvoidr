import { escapeHtml } from '../sanitize';
import { padding, type BlockSpec } from './spec';

export const heading: BlockSpec<'heading'> = {
  defaults: () => ({ text: '', size: 28, align: 'left', color: '' }),
  toMjml: (block, context) =>
    block.text.trim()
      ? `<mj-text ${padding(block, context)} align="${block.align}" color="${block.color || context.theme.text}" font-size="${block.size}px" line-height="1.2" font-weight="700">` +
        `<h1 style="margin:0;font-size:inherit;line-height:inherit;font-weight:inherit;">${escapeHtml(block.text)}</h1></mj-text>`
      : '',
};
