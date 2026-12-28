import { createBlock, isBlockType, newId } from './blocks';
import { isColor } from './color';
import { isBuilderDesign } from './design';
import { hasKey } from './has-key';
import { safeLink, sanitizeRichText } from './sanitize';
import { COLUMN_WIDTHS, DEFAULT_THEME, FONTS } from './theme';
import type { Block, ColumnLayout, EmailDocument, EmailTheme, FontKey, LeafBlock } from './types';

/*
 * Reads a saved design. Templates can come from other people through the marketplace, so
 * every value is checked: what is unknown or broken is left out or replaced by its default.
 */

type Raw = Record<string, unknown>;

const isObject = (value: unknown): value is Raw => typeof value === 'object' && value !== null && !Array.isArray(value);
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const text = (value: unknown) => (typeof value === 'string' ? value : '');
const within = (value: unknown, fallback: number, [min, max]: [number, number]) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

const LIMITS: Record<string, [number, number]> = { space: [0, 80], size: [10, 64], width: [10, 100], radius: [0, 48], height: [4, 200], percent: [0, 100] };

export const emptyDocument = (): EmailDocument => ({ editor: 'mailvoidr', version: 1, previewText: '', theme: { ...DEFAULT_THEME }, blocks: [] });

function parseTheme(raw: unknown): EmailTheme {
  const theme = isObject(raw) ? raw : {};
  const color = (key: 'background' | 'surface' | 'text' | 'accent') => (isColor(theme[key]) ? (theme[key] as string) : DEFAULT_THEME[key]);
  return {
    background: color('background'),
    surface: color('surface'),
    text: color('text'),
    accent: color('accent'),
    font: hasKey(FONTS, theme.font) ? (theme.font as FontKey) : DEFAULT_THEME.font,
    width: within(theme.width, DEFAULT_THEME.width, [480, 720]),
    radius: within(theme.radius, DEFAULT_THEME.radius, [0, 32]),
  };
}

/** Fields that need more than "the same kind of value as the default". */
const FIELDS: Record<string, (value: unknown, fallback: unknown) => unknown> = {
  html: (value) => sanitizeRichText(text(value)),
  src: (value) => (/^(https?:\/\/|\{\{)/i.test(text(value)) ? value : ''),
  href: safeLink,
  color: (value) => (isColor(value) ? value : ''),
  background: (value) => (isColor(value) || value === 'soft' || value === 'strong' ? value : ''),
  align: (value, fallback) => (['left', 'center', 'right'].includes(text(value)) ? value : fallback),
  layout: (value, fallback) => (hasKey(COLUMN_WIDTHS, value) ? value : fallback),
};

function parseField(key: string, value: unknown, fallback: unknown): unknown {
  if (hasKey(FIELDS, key)) return FIELDS[key](value, fallback);
  if (fallback === null) return typeof value === 'number' ? within(value, 0, LIMITS[key]) : null;
  if (typeof fallback === 'number') return within(value, fallback, LIMITS[key] ?? [0, 1000]);
  if (typeof fallback === 'boolean') return typeof value === 'boolean' ? value : fallback;
  return text(value);
}

/** Lines of a rows or links block. Both have a label; the second part differs. */
const parseItems = (raw: unknown, isLinks: boolean) =>
  list(raw).filter(isObject).map((item) => (isLinks ? { label: text(item.label), href: safeLink(item.href) } : { label: text(item.label), value: text(item.value) }));

function parseBlock(raw: unknown, nested: boolean): Block | null {
  if (!isObject(raw) || !isBlockType(raw.type) || (nested && raw.type === 'columns')) return null;
  const defaults = createBlock(raw.type) as unknown as Raw;
  const block: Raw = { ...defaults, id: text(raw.id) || newId() };

  for (const key of Object.keys(defaults)) {
    if (key === 'id' || key === 'type' || key === 'columns') continue;
    block[key] = key === 'items' ? parseItems(raw.items, raw.type === 'links') : parseField(key, raw[key], defaults[key]);
  }
  if (raw.type === 'columns') {
    const columns = list(raw.columns);
    block.columns = COLUMN_WIDTHS[block.layout as ColumnLayout].map((_, i) => parseBlocks(columns[i], true) as LeafBlock[]);
  }
  return block as unknown as Block;
}

const parseBlocks = (raw: unknown, nested = false): Block[] =>
  list(raw).map((item) => parseBlock(item, nested)).filter((block): block is Block => block !== null);

/** Turns a saved design into a document that is safe to show. */
export function parseDocument(design: unknown): EmailDocument {
  if (!isBuilderDesign(design)) return emptyDocument();
  const raw = design as Raw;
  return { ...emptyDocument(), previewText: text(raw.previewText), theme: parseTheme(raw.theme), blocks: parseBlocks(raw.blocks) };
}

/** The same string for the same email, even after the server trimmed its values or reordered its keys. */
export const fingerprint = (design: unknown): string =>
  JSON.stringify(parseDocument(design), (_, value) => (typeof value === 'string' ? value.trim() : value));
