import { describe, expect, it } from 'vitest';
import { compileDesign } from './compile-design';

const compile = async (blocks: unknown[], rest = {}) => {
  const result = await compileDesign({ blocks, ...rest });
  if (result.ok === false) throw new Error(result.error);
  return result;
};

describe('compileDesign', () => {
  it('fills in what was left out and has nothing to say about a good design', async () => {
    const { design, html, notes } = await compile([{ type: 'heading', text: 'Hi {{name}}' }, { type: 'button', label: 'Go', href: 'https://a.com' }], { theme: { accent: '#0055FF' } });
    expect(design).toMatchObject({ editor: 'mailvoidr', theme: { accent: '#0055FF', font: 'sans' }, blocks: [{ size: 28 }, { align: 'left' }] });
    expect(html).toContain('Hi {{name}}');
    expect(notes).toEqual([]);
  });

  it('says what it changed or left out', async () => {
    const { notes } = await compile([
      { type: 'hero' },
      { type: 'heading', text: 'Hi', fontSize: 40, align: 'middle' },
      { type: 'text', html: '<p>Hi <b>you</b> <span>x</span></p>' },
      { type: 'button', label: 'Go', href: 'javascript:1' },
      { type: 'columns', layout: '50-50', columns: [[{ type: 'columns' }, { type: 'image' }], [], []] },
    ], { theme: { text: '#FFFFFF' } });
    expect(notes.join('\n')).toMatchInlineSnapshot(`
      "theme: the text is hard to read on this surface. Use colours that differ more.
      blocks[0]: "hero" is not a block type, so it was left out.
      blocks[1].fontSize does not exist. Settings here: space, text, size, align, color.
      blocks[1].align: "middle" is not allowed, so it became "left".
      blocks[2].html: removed <span>. Text allows paragraphs, bold, italic, underline, links and lists.
      blocks[3].href: "javascript:1" is not allowed, so it became "".
      blocks[3]: this button has no link yet.
      blocks[4]: layout "50-50" holds 2 column(s), so the rest were left out.
      blocks[4].columns[0][0]: columns cannot go inside columns, so it was left out.
      blocks[4].columns[0][1]: this image has no picture yet. Give src an https address, or tell the user to upload it in the editor."
    `);
  });

  it('gives copied blocks their own ids', async () => {
    const { design } = await compile([{ type: 'spacer', id: 'a' }, { type: 'spacer', id: 'a' }, { type: 'columns', id: 'b', columns: [[{ type: 'spacer', id: 'b' }]] }]);
    const ids = design.blocks.flatMap((block) => [block.id, ...(block.type === 'columns' ? block.columns.flat().map((child) => child.id) : [])]);
    expect(new Set(ids).size).toBe(4);
  });

  it('refuses an email that grows too long, and keeps its notes short', async () => {
    const many = (type: string, count: number) => Array.from({ length: count }, () => ({ type }));
    expect(await compileDesign({ blocks: many('spacer', 3000) })).toMatchObject({ ok: false });
    expect((await compile([...many('x', 100), { type: 'spacer' }])).notes).toHaveLength(40);
  });

  it.each([null, [], 'x', {}, { blocks: [{ type: 'hero' }] }])('refuses %j', async (input) => expect(await compileDesign(input)).toMatchObject({ ok: false }));
});
