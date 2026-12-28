import { isBlockType } from '@/lib/email-builder/blocks';
import { contrast } from '@/lib/email-builder/color';
import { COLUMN_WIDTHS } from '@/lib/email-builder/theme';
import type { Block, ColumnsBlock, EmailDocument } from '@/lib/email-builder/types';

type Raw = Record<string, unknown>;

const isObject = (value: unknown): value is Raw => typeof value === 'object' && value !== null && !Array.isArray(value);
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const isEmpty = (value: unknown) => value === null || value === undefined || value === '';
const show = (value: unknown) => JSON.stringify(value).slice(0, 80);

/** Tags that are kept, some under another name. */
const KEPT_TAG = /^(p|br|b|strong|i|em|u|a|ul|ol|li|div)$/;

function htmlNotes(at: string, raw: unknown): string[] {
  const tags = [...String(raw).matchAll(/<([a-z][\w-]*)/gi)].map((match) => match[1].toLowerCase());
  const dropped = [...new Set(tags.filter((tag) => !KEPT_TAG.test(tag)))];
  return dropped.length ? [`${at}: removed <${dropped.join('>, <')}>. Text allows paragraphs, bold, italic, underline, links and lists.`] : [];
}

/** Compares what was asked for with what the editor understood. */
function settingNotes(raw: Raw, kept: Raw, path: string, skip: string[]): string[] {
  return Object.keys(raw).filter((key) => !skip.includes(key)).flatMap((key) => {
    const at = `${path}.${key}`;
    if (!(key in kept)) return [`${at} does not exist. Settings here: ${Object.keys(kept).filter((name) => !skip.includes(name)).join(', ')}.`];
    if (key === 'html') return htmlNotes(at, raw[key]);
    if (isEmpty(raw[key]) || JSON.stringify(raw[key]) === JSON.stringify(kept[key])) return [];
    return [`${at}: ${show(raw[key])} is not allowed, so it became ${show(kept[key])}.`];
  });
}

function gapNotes(block: Block, path: string): string[] {
  if (block.type === 'image' && !block.src) return [`${path}: this image has no picture yet. Give src an https address, or tell the user to upload it in the editor.`];
  if (block.type === 'button' && !block.href) return [`${path}: this button has no link yet.`];
  if (block.type === 'video' && !block.href) return [`${path}: this video has no link, so it is left out of the email.`];
  return [];
}

function columnNotes(raw: Raw, block: ColumnsBlock, path: string): string[] {
  const room = COLUMN_WIDTHS[block.layout].length;
  const given = list(raw.columns);
  const extra = given.length > room ? [`${path}: layout "${block.layout}" holds ${room} column(s), so the rest were left out.`] : [];
  return [...extra, ...block.columns.flatMap((column, i) => blockNotes(list(given[i]), column, `${path}.columns[${i}]`))];
}

function blockNotes(raws: unknown[], blocks: Block[], path: string): string[] {
  const nested = path.includes('.columns');
  let next = 0;
  return raws.flatMap((raw, i) => {
    const at = `${path}[${i}]`;
    if (!isObject(raw) || !isBlockType(raw.type)) return [`${at}: ${show(isObject(raw) ? raw.type ?? 'no type' : raw)} is not a block type, so it was left out.`];
    if (nested && raw.type === 'columns') return [`${at}: columns cannot go inside columns, so it was left out.`];
    // Every other block is kept, in the same order.
    const block = blocks[next++];
    const notes = [...settingNotes(raw, block as unknown as Raw, at, ['id', 'type', 'columns']), ...gapNotes(block, at)];
    return block.type === 'columns' ? [...notes, ...columnNotes(raw, block, at)] : notes;
  });
}

/** What was changed, left out or still missing, in words an AI can act on. */
export function reviewDesign(raw: Raw, doc: EmailDocument): string[] {
  const { theme } = doc;
  return [
    ...settingNotes(raw, doc as unknown as Raw, 'design', ['editor', 'version', 'theme', 'blocks']),
    ...(isObject(raw.theme) ? settingNotes(raw.theme, theme as unknown as Raw, 'theme', []) : []),
    ...(contrast(theme.text, theme.surface) < 4.5 ? ['theme: the text is hard to read on this surface. Use colours that differ more.'] : []),
    ...blockNotes(list(raw.blocks), doc.blocks, 'blocks'),
  ];
}
