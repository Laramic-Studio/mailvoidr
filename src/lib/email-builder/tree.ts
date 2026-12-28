import { newId } from './blocks';
import { COLUMN_WIDTHS, backgroundColor, themeOn } from './theme';
import type { Block, ColumnLayout, ColumnsBlock, EmailDocument, EmailTheme, LeafBlock, Place } from './types';

/** The same block with new ids, inside columns too. */
export function cloneBlock<T extends Block>(block: T): T {
  const copy = { ...block, id: newId() };
  if (copy.type === 'columns') copy.columns = copy.columns.map((column) => column.map((child) => cloneBlock(child)));
  return copy;
}

export function findBlock(blocks: Block[], id: string | null): Block | null {
  for (const block of blocks) {
    if (block.id === id) return block;
    const inside = block.type === 'columns' ? findBlock(block.columns.flat(), id) : null;
    if (inside) return inside;
  }
  return null;
}

export function placeOf(blocks: Block[], id: string): Place | null {
  const index = blocks.findIndex((block) => block.id === id);
  if (index >= 0) return { parentId: null, column: 0, index };
  for (const block of blocks) {
    if (block.type !== 'columns') continue;
    for (const [column, children] of block.columns.entries()) {
      const at = children.findIndex((child) => child.id === id);
      if (at >= 0) return { parentId: block.id, column, index: at };
    }
  }
  return null;
}

/** Runs `change` on the list a place points into. */
function changeList(blocks: Block[], place: Pick<Place, 'parentId' | 'column'>, change: (list: Block[]) => Block[]): Block[] {
  if (!place.parentId) return change(blocks);
  return blocks.map((block) =>
    block.id === place.parentId && block.type === 'columns'
      ? { ...block, columns: block.columns.map((column, i) => (i === place.column ? (change(column) as LeafBlock[]) : column)) }
      : block,
  );
}

export function listAt(blocks: Block[], place: Pick<Place, 'parentId' | 'column'>): Block[] {
  if (!place.parentId) return blocks;
  const parent = findBlock(blocks, place.parentId) as ColumnsBlock | null;
  return parent?.columns[place.column] ?? [];
}

export function updateBlock(blocks: Block[], id: string, patch: Partial<Block>): Block[] {
  const place = placeOf(blocks, id);
  if (!place) return blocks;
  return changeList(blocks, place, (list) => list.map((block) => (block.id === id ? ({ ...block, ...patch } as Block) : block)));
}

/** Columns cannot go inside columns, so that insert changes nothing. */
export function insertBlocks(blocks: Block[], added: Block[], place: Place): Block[] {
  if (place.parentId && added.some((block) => block.type === 'columns')) return blocks;
  return changeList(blocks, place, (list) => [...list.slice(0, place.index), ...added, ...list.slice(place.index)]);
}

export function removeBlock(blocks: Block[], id: string): Block[] {
  const place = placeOf(blocks, id);
  return place ? changeList(blocks, place, (list) => list.filter((block) => block.id !== id)) : blocks;
}

/** `to` is counted before the block is lifted out, the way it looks on screen. */
export function moveBlock(blocks: Block[], id: string, to: Place): Block[] {
  const block = findBlock(blocks, id);
  const from = placeOf(blocks, id);
  if (!block || !from || (to.parentId && block.type === 'columns')) return blocks;
  const sameList = from.parentId === to.parentId && from.column === to.column;
  const index = sameList && from.index < to.index ? to.index - 1 : to.index;
  if (sameList && index === from.index) return blocks;
  return insertBlocks(removeBlock(blocks, id), [block], { ...to, index });
}

export function duplicateBlock(blocks: Block[], id: string): { blocks: Block[]; id: string } {
  const block = findBlock(blocks, id);
  const place = placeOf(blocks, id);
  if (!block || !place) return { blocks, id };
  const copy = cloneBlock(block);
  return { blocks: insertBlocks(blocks, [copy], { ...place, index: place.index + 1 }), id: copy.id };
}

/** Changes the column shape. Blocks from a dropped column move into the last one. */
export function relayout(block: ColumnsBlock, layout: ColumnLayout): Pick<ColumnsBlock, 'layout' | 'columns'> {
  const count = COLUMN_WIDTHS[layout].length;
  const columns = Array.from({ length: count }, (_, i) => block.columns[i] ?? []);
  columns[count - 1] = [...columns[count - 1], ...block.columns.slice(count).flat()];
  return { layout, columns };
}

/** The theme a block is drawn with: the email's, adjusted when it sits in a coloured box. */
export function themeAt({ blocks, theme }: EmailDocument, id: string): EmailTheme {
  const parent = findBlock(blocks, placeOf(blocks, id)?.parentId ?? null);
  return parent?.type === 'columns' ? themeOn(theme, backgroundColor(theme, parent.background)) : theme;
}
