import { readableOn } from '../color';
import { escapeHtml, hrefAttribute } from '../sanitize';
import { cornerOf } from '../theme';
import { padding, type BlockSpec } from './spec';

export const button: BlockSpec<'button'> = {
  defaults: () => ({ label: 'Open', href: '', align: 'left', wide: false, width: 100, radius: null, color: '' }),
  toMjml: (block, context) => {
    const color = block.color || context.theme.accent;
    const width = block.wide ? ` width="${block.width}%"` : '';
    return `<mj-button ${padding(block, context)} align="${block.align}" background-color="${color}" color="${readableOn(color)}" font-size="16px" font-weight="600" border-radius="${block.radius ?? cornerOf(context.theme)}px" inner-padding="14px 26px"${width}${hrefAttribute(block.href)}>${escapeHtml(block.label)}</mj-button>`;
  },
};
