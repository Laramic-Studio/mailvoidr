import type { Block, LeafType } from '@/lib/email-builder/types';
import { button } from './button';
import { code } from './code';
import type { BlockParts } from './contract';
import { divider } from './divider';
import { heading } from './heading';
import { html } from './html';
import { image } from './image';
import { links } from './links';
import { progress } from './progress';
import { quote } from './quote';
import { rows } from './rows';
import { spacer } from './spacer';
import { text } from './text';
import { video } from './video';

const PARTS: { [T in LeafType]: BlockParts<T> } = { heading, text, quote, button, code, links, image, video, progress, rows, divider, spacer, html };

/** The block's parts, for code that handles any block. */
export const partsOf = (type: LeafType) => PARTS[type] as unknown as BlockParts<LeafType>;

/** The block's name as people see it. One column is what the library calls a box. */
export const blockLabel = (block: Block) => {
  if (block.type !== 'columns') return PARTS[block.type].label;
  return block.columns.length === 1 ? 'Box' : 'Columns';
};
