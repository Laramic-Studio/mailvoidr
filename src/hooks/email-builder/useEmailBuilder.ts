import { useCallback, useMemo, useState } from 'react';
import { duplicateBlock, findBlock, insertBlocks, listAt, moveBlock, placeOf, removeBlock, updateBlock } from '@/lib/email-builder/tree';
import type { Block, EmailDocument, EmailTheme, Place } from '@/lib/email-builder/types';
import type { TemplateDesign } from '@/types';
import { useEmailDocument } from './useEmailDocument';

const atTop = (index: number): Place => ({ parentId: null, column: 0, index });
const hasColumns = (blocks: Block[]) => blocks.some((block) => block.type === 'columns');

/** Everything the editor's parts can do to the email, and which block is selected. */
export function useEmailBuilder(design: TemplateDesign | null | undefined, start?: EmailDocument) {
  const { doc, change, ...history } = useEmailDocument(design, start);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** The block that should take the caret, because it was just added. */
  const [focusId, setFocusId] = useState<string | null>(null);
  const selected = useMemo(() => findBlock(doc.blocks, selectedId), [doc.blocks, selectedId]);

  const setBlocks = useCallback((edit: (blocks: Block[]) => Block[], key?: string) => {
    change((current) => {
      const blocks = edit(current.blocks);
      return blocks === current.blocks ? current : { ...current, blocks };
    }, key);
  }, [change]);

  const select = useCallback((id: string | null, focus = false) => {
    setSelectedId(id);
    setFocusId(focus ? id : null);
  }, []);

  const patch = (id: string, values: Partial<Block>) =>
    setBlocks((blocks) => updateBlock(blocks, id, values), `${id}:${Object.keys(values).join()}`);

  const patchTheme = (values: Partial<EmailTheme>) =>
    change((current) => ({ ...current, theme: { ...current.theme, ...values } }), `theme:${Object.keys(values).join()}`);

  const setPreviewText = (previewText: string) => change((current) => ({ ...current, previewText }), 'previewText');

  const insert = (added: Block[], place: Place) => {
    setBlocks((blocks) => insertBlocks(blocks, added, place));
    select(added[0].id, true);
  };

  /** Adds below the selected block, or at the end. Columns go below the columns they cannot go into. */
  const insertNext = (added: Block[]) => {
    const at = selected ? placeOf(doc.blocks, selected.id) : null;
    if (!at) insert(added, atTop(doc.blocks.length));
    else if (at.parentId && hasColumns(added)) insert(added, atTop(placeOf(doc.blocks, at.parentId).index + 1));
    else insert(added, { ...at, index: at.index + 1 });
  };

  /** Swaps an empty block for another, as the "/" menu does. */
  const replace = (id: string, block: Block) => {
    const at = placeOf(doc.blocks, id);
    if (!at || (at.parentId && block.type === 'columns')) return;
    setBlocks((blocks) => insertBlocks(removeBlock(blocks, id), [block], at));
    select(block.id, true);
  };

  const move = (id: string, place: Place) => setBlocks((blocks) => moveBlock(blocks, id, place));

  const canNudge = (id: string, by: -1 | 1) => {
    const at = placeOf(doc.blocks, id);
    return at !== null && (by < 0 ? at.index > 0 : at.index < listAt(doc.blocks, at).length - 1);
  };

  /** One step up or down. Going down, the gap after the next block is two further on. */
  const nudge = (id: string, by: -1 | 1) => {
    const at = placeOf(doc.blocks, id);
    if (at && canNudge(id, by)) move(id, { ...at, index: by < 0 ? at.index - 1 : at.index + 2 });
  };

  const remove = (id: string) => {
    const at = placeOf(doc.blocks, id);
    const before = at && at.index > 0 ? listAt(doc.blocks, at)[at.index - 1].id : null;
    setBlocks((blocks) => removeBlock(blocks, id));
    select(before, true);
  };

  const duplicate = (id: string) => {
    const copy = duplicateBlock(doc.blocks, id);
    setBlocks(() => copy.blocks);
    select(copy.id);
  };

  /** Starts from a ready-made email. A blank one puts the caret in its only block. */
  const load = (next: EmailDocument) => {
    change(() => next);
    select(next.blocks.length === 1 ? next.blocks[0].id : null, true);
  };

  return {
    ...history, doc, selected, focusId,
    select, patch, patchTheme, setPreviewText, insert, insertNext, replace, move, nudge, canNudge, remove, duplicate, load,
  };
}

export type EmailBuilderState = ReturnType<typeof useEmailBuilder>;
