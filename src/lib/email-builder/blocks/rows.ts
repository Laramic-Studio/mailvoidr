import { escapeHtml } from '../sanitize';
import { hairline } from '../theme';
import { padding, type BlockSpec } from './spec';

export const rows: BlockSpec<'rows'> = {
  defaults: () => ({ items: [{ label: 'Item', value: '$20.00' }, { label: 'Total', value: '$20.00' }], total: true }),
  toMjml: (block, context) => {
    if (!block.items.length) return '';
    const { theme } = context;
    const lines = block.items.map((item, i) => {
      const last = i === block.items.length - 1;
      const css = `padding:10px 0;${last ? '' : `border-bottom:1px solid ${hairline(theme)};`}${last && block.total ? 'font-weight:700;' : ''}`;
      return `<tr><td align="left" style="${css}">${escapeHtml(item.label)}</td><td align="right" style="${css}">${escapeHtml(item.value)}</td></tr>`;
    });
    return `<mj-table ${padding(block, context)} color="${theme.text}" font-size="15px" line-height="1.5">${lines.join('')}</mj-table>`;
  },
};
