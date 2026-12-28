import { isBlankHtml, sanitizeRichText } from '../sanitize';
import type { EmailTheme } from '../types';
import { padding, type BlockSpec } from './spec';

/** Mail apps often ignore stylesheets, so paragraphs, lists and links carry their own styles. */
function inlineStyles(html: string, theme: EmailTheme): string {
  const { body } = new DOMParser().parseFromString(sanitizeRichText(html), 'text/html');
  const style = (selector: string, css: string) => body.querySelectorAll(selector).forEach((node) => node.setAttribute('style', css));
  style('p', 'margin:0 0 12px;');
  style('ul,ol', 'margin:0 0 12px;padding-left:24px;');
  style('li', 'margin:0 0 4px;');
  style('a', `color:${theme.accent};text-decoration:underline;`);
  // Written as text, not through `node.style`, which every browser (and the server) spells differently.
  const last = body.lastElementChild;
  if (last?.matches('p,ul,ol')) last.setAttribute('style', last.getAttribute('style').replace('0 0 12px', '0'));
  return body.innerHTML;
}

export const text: BlockSpec<'text'> = {
  defaults: () => ({ html: '', size: 16, align: 'left', color: '' }),
  toMjml: (block, context) =>
    isBlankHtml(block.html)
      ? ''
      : `<mj-text ${padding(block, context)} align="${block.align}" color="${block.color || context.theme.text}" font-size="${block.size}px" line-height="1.6">${inlineStyles(block.html, context.theme)}</mj-text>`,
};
