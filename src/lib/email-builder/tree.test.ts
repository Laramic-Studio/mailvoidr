import { describe, expect, it } from 'vitest';
import { createBlock } from './blocks';
import { duplicateBlock, insertBlocks, moveBlock, placeOf, relayout, removeBlock, themeAt } from './tree';
import { emptyDocument } from './parse';
import type { Block, ColumnsBlock } from './types';

const top = (index: number) => ({ parentId: null, column: 0, index });
const three = (): Block[] => [createBlock('text', { id: 'a' }), createBlock('button', { id: 'b' }), createBlock('divider', { id: 'c' })];
const ids = (blocks: Block[]) => blocks.map((block) => block.id);

describe('moving blocks', () => {
  it('moves down and up the way it looks on screen', () => {
    expect(ids(moveBlock(three(), 'a', top(2)))).toEqual(['b', 'a', 'c']);
    expect(ids(moveBlock(three(), 'c', top(0)))).toEqual(['c', 'a', 'b']);
  });

  it('changes nothing when a block lands where it was', () => {
    const blocks = three();
    expect(moveBlock(blocks, 'b', top(1))).toBe(blocks);
    expect(moveBlock(blocks, 'b', top(2))).toBe(blocks);
  });

  it('moves into a column, but never columns into columns', () => {
    const inside = { parentId: 'box', column: 1, index: 0 };
    const blocks: Block[] = [...three(), createBlock('columns', { id: 'box' })];
    const moved = moveBlock(blocks, 'b', inside);
    expect(placeOf(moved, 'b')).toEqual(inside);
    expect(ids(removeBlock(moved, 'b'))).toEqual(['a', 'c', 'box']);
    expect(insertBlocks(blocks, [createBlock('columns')], inside)).toBe(blocks);
  });
});

describe('columns', () => {
  const full = () => createBlock('columns', { layout: '33-33-33', columns: [[createBlock('text')], [createBlock('text')], [createBlock('button')]] });

  it('gives a copy new ids all the way down', () => {
    const block = full();
    const copy = duplicateBlock([block], block.id).blocks[1] as ColumnsBlock;
    expect(copy.id).not.toBe(block.id);
    expect(copy.columns[0][0].id).not.toBe(block.columns[0][0].id);
  });

  it('keeps every block when there are fewer columns', () => {
    expect(relayout(full(), '50-50').columns.map((column) => column.length)).toEqual([1, 2]);
  });

  it('keeps text readable on a strong background', () => {
    const text = createBlock('text');
    const doc = { ...emptyDocument(), blocks: [createBlock('columns', { layout: '100', background: 'strong', columns: [[text]] })] };
    expect(themeAt(doc, text.id)).toMatchObject({ surface: doc.theme.text, text: '#FFFFFF', accent: '#FFFFFF' });
  });
});
