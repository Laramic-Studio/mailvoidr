import { newId } from '@/lib/email-builder/blocks';
import { compileEmail } from '@/lib/email-builder/compile';
import { parseDocument } from '@/lib/email-builder/parse';
import type { Block, EmailDocument } from '@/lib/email-builder/types';
import { reviewDesign } from './review';

/** A small design can grow into megabytes of HTML, which would be stored with every version. */
const MAX_HTML = 500_000;
const MAX_NOTES = 40;

export type CompiledDesign = { ok: true; design: EmailDocument; html: string; notes: string[] } | { ok: false; error: string };

/** The editor finds blocks by id, and an AI that copies a block copies its id too. */
function withOwnIds<T extends Block>(blocks: T[], seen = new Set<string>()): T[] {
  return blocks.map((block) => {
    const id = seen.has(block.id) ? newId() : block.id;
    seen.add(id);
    return block.type === 'columns' ? { ...block, id, columns: block.columns.map((column) => withOwnIds(column, seen)) } : { ...block, id };
  });
}

/** Turns a design written by an AI into one the editor can open, and into the email itself. */
export async function compileDesign(input: unknown): Promise<CompiledDesign> {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return { ok: false, error: 'The design must be an object with a list of blocks.' };

  const raw = { ...input, editor: 'mailvoidr' } as Record<string, unknown>;
  const doc = parseDocument(raw);
  if (!doc.blocks.length) return { ok: false, error: 'The design has no blocks that can be used. Read get_template_design_guide for the block types.' };

  const design = { ...doc, blocks: withOwnIds(doc.blocks) };
  const html = await compileEmail(design);
  if (html.length > MAX_HTML) return { ok: false, error: 'The email is too long. Use fewer blocks: Gmail already cuts emails off at about 100 KB.' };

  return { ok: true, design, html, notes: reviewDesign(raw, design).slice(0, MAX_NOTES) };
}
