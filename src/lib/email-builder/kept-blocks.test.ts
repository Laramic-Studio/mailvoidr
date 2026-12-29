import { expect, it } from 'vitest';
import { createBlock } from './blocks';
import { isBuilderDesign } from './design';
import { keepBlocks, keptBlocksOf } from './kept-blocks';
import { emptyDocument } from './parse';

it('gives kept blocks back, and never passes them off as the email', () => {
  const doc = { ...emptyDocument(), blocks: [createBlock('heading', { text: 'Hi' })] };
  const kept = JSON.parse(JSON.stringify(keepBlocks(doc)));
  expect(keptBlocksOf(kept)).toEqual(doc);
  expect(isBuilderDesign(kept)).toBe(false);
});

it('finds nothing in other designs', () => {
  for (const design of [null, undefined, 'x', emptyDocument(), { body: {} }, keepBlocks(emptyDocument())]) expect(keptBlocksOf(design)).toBeUndefined();
});
