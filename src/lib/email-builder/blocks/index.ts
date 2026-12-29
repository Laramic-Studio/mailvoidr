import { hasKey } from '../has-key';
import type { Block, BlockType, ColumnsBlock, LeafBlock, LeafType } from '../types';
import { button } from './button';
import { code } from './code';
import { divider } from './divider';
import { heading } from './heading';
import { html } from './html';
import { image } from './image';
import { links } from './links';
import { progress } from './progress';
import { quote } from './quote';
import { rows } from './rows';
import { spacer } from './spacer';
import type { BlockSpec, RenderContext } from './spec';
import { text } from './text';
import { video } from './video';

const SPECS: { [T in LeafType]: BlockSpec<T> } = { heading, text, quote, button, code, links, image, video, progress, rows, divider, spacer, html };

export const newId = () => crypto.randomUUID();

const emptyColumns = (): ColumnsBlock => ({ id: newId(), type: 'columns', space: 10, layout: '50-50', columns: [[], []], background: '', bleed: false });

export const isBlockType = (type: unknown): type is BlockType => type === 'columns' || hasKey(SPECS, type);

/** A new block with its starting values, changed by `values`. */
export function createBlock<T extends BlockType>(type: T, values: Partial<Extract<Block, { type: T }>> = {}): Extract<Block, { type: T }> {
  const base = type === 'columns' ? emptyColumns() : { id: newId(), type, space: 10, ...SPECS[type as LeafType].defaults() };
  return { ...base, ...values } as Extract<Block, { type: T }>;
}

export function leafToMjml(block: LeafBlock, context: RenderContext): string {
  const spec = SPECS[block.type] as { toMjml: (block: LeafBlock, context: RenderContext) => string };
  return spec.toMjml(block, context);
}
