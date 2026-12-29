import type { TemplateDesign } from '@/types';
import { parseDocument } from './parse';
import type { EmailDocument } from './types';

/*
 * An email that was turned into HTML keeps its blocks, so people can go back to them. They are saved in place of
 * a design under another name: the HTML is what is sent, and nothing may take the blocks for the email itself.
 */

const KEPT = 'mailvoidr-html';

export const keepBlocks = (blocks: EmailDocument): TemplateDesign => ({ editor: KEPT, blocks });

/** The blocks an HTML email had before, or undefined when it never had any. */
export function keptBlocksOf(design: unknown): EmailDocument | undefined {
  if (typeof design !== 'object' || design === null || (design as { editor?: unknown }).editor !== KEPT) return undefined;
  const doc = parseDocument((design as { blocks?: unknown }).blocks);
  return doc.blocks.length ? doc : undefined;
}
