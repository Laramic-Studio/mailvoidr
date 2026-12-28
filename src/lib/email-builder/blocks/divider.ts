import { hairline } from '../theme';
import { padding, type BlockSpec } from './spec';

export const divider: BlockSpec<'divider'> = {
  defaults: () => ({ color: '' }),
  toMjml: (block, context) => `<mj-divider ${padding(block, context)} border-width="1px" border-color="${block.color || hairline(context.theme)}" />`,
};
