import { escapeHtml } from '../sanitize';
import { FONTS, cornerOf, tint } from '../theme';
import { padding, type BlockSpec } from './spec';

export const code: BlockSpec<'code'> = {
  defaults: () => ({ value: '{{code}}', align: 'center' }),
  toMjml: (block, context) => {
    const { theme } = context;
    return `<mj-table ${padding(block, context)} align="${block.align}" width="auto" color="${theme.text}"><tr><td style="background:${tint(theme)};border-radius:${cornerOf(theme)}px;padding:18px 28px;font-family:${FONTS.mono.stack};font-size:30px;line-height:1.2;font-weight:700;letter-spacing:6px;">${escapeHtml(block.value)}</td></tr></mj-table>`;
  },
};
