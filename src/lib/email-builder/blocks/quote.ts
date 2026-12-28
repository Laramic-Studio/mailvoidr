import { escapeHtml } from '../sanitize';
import { muted } from '../theme';
import { padding, type BlockSpec } from './spec';

export const quote: BlockSpec<'quote'> = {
  defaults: () => ({ text: '', author: '' }),
  toMjml: (block, context) => {
    if (!block.text.trim()) return '';
    const { theme } = context;
    const author = block.author.trim() ? `<div style="margin-top:8px;font-size:14px;color:${muted(theme)};">${escapeHtml(block.author)}</div>` : '';
    return `<mj-table ${padding(block, context)} color="${theme.text}" font-size="18px" line-height="1.5"><tr><td style="border-left:3px solid ${theme.accent};padding:2px 0 2px 18px;">${escapeHtml(block.text)}${author}</td></tr></mj-table>`;
  },
};
