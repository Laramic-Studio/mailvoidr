import { escapeHtml } from '../sanitize';
import { hairline } from '../theme';
import { padding, type BlockSpec } from './spec';

const cell = (percent: number, color: string) =>
  percent > 0 ? `<td width="${percent}%" style="width:${percent}%;height:8px;line-height:8px;font-size:0;background:${color};">&nbsp;</td>` : '';

export const progress: BlockSpec<'progress'> = {
  defaults: () => ({ label: 'On its way', percent: 65, color: '' }),
  toMjml: (block, context) => {
    const { theme } = context;
    const bar = cell(block.percent, block.color || theme.accent) + cell(100 - block.percent, hairline(theme));
    return (
      `<mj-table ${padding(block, context)} color="${theme.text}" font-size="15px" line-height="1.5">` +
      `<tr><td align="left">${escapeHtml(block.label)}</td><td align="right" style="font-weight:700;">${block.percent}%</td></tr>` +
      `<tr><td colspan="2" style="padding-top:8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-radius:4px;overflow:hidden;"><tr>${bar}</tr></table></td></tr></mj-table>`
    );
  },
};
