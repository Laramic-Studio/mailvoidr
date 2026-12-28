import { describe, expect, it } from 'vitest';
import { createBlock } from './blocks';
import { isBuilderDesign } from './design';
import { LIBRARY } from './library';
import { emptyDocument, fingerprint, parseDocument } from './parse';
import { SECTIONS } from './sections';
import { STARTERS } from './starters';

const design = (blocks: unknown[], rest = {}) => ({ editor: 'mailvoidr', blocks, ...rest });

describe('parseDocument', () => {
  it('cleans a hostile design', () => {
    const doc = parseDocument(design([
      { type: 'text', html: '<img src=x onerror=1>ok' },
      { type: 'image', src: 'javascript:1' },
      { type: 'button', href: 'javascript:1', color: 'red;background:url(x)' },
      { type: 'columns', background: 'url(x)', layout: 'constructor', columns: [[{ type: 'columns' }, { type: 'spacer', height: 1e9 }]] },
      { type: 'constructor' }, { type: '__proto__' }, null,
    ], { theme: { accent: 'red;x', width: 99999, font: 'toString' } }));

    expect(doc.theme).toMatchObject({ accent: '#1A1A19', width: 720, font: 'sans' });
    expect(doc.blocks).toMatchObject([
      { html: 'ok' }, { src: '' }, { href: '', color: '' },
      { background: '', layout: '50-50', columns: [[{ type: 'spacer', height: 200 }], []] },
    ]);
    expect(doc.blocks).toHaveLength(4);
  });

  it.each([
    ...LIBRARY.flatMap(({ items }) => items).map((item) => [item.id, [item.create()]] as const),
    ...SECTIONS.map((section) => [section.id, section.create()] as const),
    ...STARTERS.map((starter) => [starter.id, starter.create().blocks] as const),
  ])('reads "%s" back exactly as it was made', (_, blocks) => {
    const doc = { ...emptyDocument(), blocks: [...blocks] };
    expect(parseDocument(JSON.parse(JSON.stringify(doc)))).toEqual(doc);
  });
});

describe('fingerprint', () => {
  it('is the same after the server trims values and turns empty ones into null', () => {
    const button = createBlock('button', { label: 'Go ' });
    const doc = { ...emptyDocument(), blocks: [button] };
    expect(fingerprint({ ...doc, previewText: null, blocks: [{ ...button, href: null, label: 'Go', color: null }] })).toBe(fingerprint(doc));
  });
});

it('tells our designs from the older editor', () => {
  expect(isBuilderDesign(emptyDocument())).toBe(true);
  expect(isBuilderDesign({ body: { rows: [] } })).toBe(false);
  expect(isBuilderDesign(null)).toBe(false);
});
