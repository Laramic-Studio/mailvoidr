import { escapeHtml, hrefAttribute } from '../sanitize';
import { muted } from '../theme';
import { padding, type BlockSpec } from './spec';

/** Links are words, not icons: icons would have to load from somewhere, and many inboxes block images. */
export const links: BlockSpec<'links'> = {
  defaults: () => ({ items: [{ label: 'Instagram', href: '' }, { label: 'X', href: '' }], align: 'center' }),
  toMjml: (block, context) => {
    const items = block.items.filter((item) => item.label.trim());
    if (!items.length) return '';
    const color = muted(context.theme);
    const html = items.map((item) => {
      const href = hrefAttribute(item.href);
      return href ? `<a${href} style="color:${color};text-decoration:underline;">${escapeHtml(item.label)}</a>` : escapeHtml(item.label);
    });
    return `<mj-text ${padding(block, context)} align="${block.align}" color="${color}" font-size="14px" line-height="1.7">${html.join(' &nbsp;&middot;&nbsp; ')}</mj-text>`;
  },
};
