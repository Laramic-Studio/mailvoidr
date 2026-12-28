import type { BlockSpec } from './spec';

export const spacer: BlockSpec<'spacer'> = {
  defaults: () => ({ space: 0, height: 32 }),
  toMjml: (block) => `<mj-spacer height="${block.height}px" />`,
};
