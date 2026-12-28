import { describe, expect, it } from 'vitest';
import { createBlock } from './blocks';
import { youtubeStill } from './blocks/video';
import { compileEmail } from './compile';
import { contrast } from './color';
import { emptyDocument } from './parse';
import { SECTIONS } from './sections';
import { STARTERS } from './starters';
import { PALETTES } from './theme';
import type { Block } from './types';

const compile = (blocks: Block[], rest = {}) => compileEmail({ ...emptyDocument(), blocks, ...rest });

describe('compileEmail', () => {
  it.each(STARTERS.map((starter) => [starter.id, starter] as const))('builds the %s starter', async (_, starter) => {
    const html = await compileEmail(starter.create());
    expect(html).toContain('<!doctype html>');
    expect(html).toContain('[if mso');
    expect(html).not.toContain('<mj-');
    for (const { key } of starter.variables) expect(html).toContain(`{{${key}}}`);
  });

  it.each(SECTIONS.map((section) => [section.id, section] as const))('builds the %s section', async (_, section) => {
    expect(await compile(section.create())).not.toContain('<mj-');
  });

  it('escapes typed text and keeps variables in links', async () => {
    const hostile = '</td></mj-table><script>1</script>"';
    const html = await compile([
      createBlock('heading', { text: hostile }),
      createBlock('quote', { text: hostile, author: hostile }),
      createBlock('code', { value: hostile }),
      createBlock('progress', { label: hostile }),
      createBlock('rows', { items: [{ label: hostile, value: hostile }] }),
      createBlock('links', { items: [{ label: hostile, href: 'https://a.com' }] }),
      createBlock('image', { src: 'https://a.com/x.png', alt: hostile }),
      createBlock('video', { href: 'https://a.com', label: hostile }),
      createBlock('button', { href: '{{link}}', label: 'A & B' }),
    ], { previewText: hostile });
    expect(html).not.toContain('<script>1');
    expect(html).toContain('href="{{link}}"');
    expect(html).toContain('A &amp; B');
  });

  it('leaves out blocks with nothing to send', async () => {
    const html = await compile([createBlock('image'), createBlock('video'), createBlock('heading')]);
    expect(html).not.toMatch(/<img|<h1|Watch the video/);
  });

  it('puts the preview text in the email', async () => {
    expect(await compile([createBlock('heading', { text: 'Hi' })], { previewText: 'Open me' })).toContain('Open me');
  });
});

it('finds the still picture of a YouTube video', () => {
  const still = 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg';
  expect(youtubeStill('https://www.youtube.com/watch?t=1&v=dQw4w9WgXcQ')).toBe(still);
  expect(youtubeStill('https://youtu.be/dQw4w9WgXcQ')).toBe(still);
  expect(youtubeStill('https://vimeo.com/1')).toBe('');
});

it.each(PALETTES.map(({ name, colors }) => [name, colors] as const))('keeps %s readable', (_, colors) => {
  expect(contrast(colors.text, colors.surface)).toBeGreaterThan(7);
  expect(contrast(colors.accent, colors.surface)).toBeGreaterThan(4.5);
});
