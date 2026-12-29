import { cleanSharedHtml, ownHtmlTag } from '../own-html';
import { padding, type BlockSpec } from './spec';

export const html: BlockSpec<'html'> = {
  defaults: () => ({ code: '' }),
  toMjml: (block, context) => {
    const code = cleanSharedHtml(block.code, block.id);
    return code ? `<mj-text ${padding(block, context)} color="${context.theme.text}" font-size="16px" line-height="1.6">${ownHtmlTag(code)}</mj-text>` : '';
  },
};
