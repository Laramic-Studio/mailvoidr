import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { compileEmail } from '@/lib/email-builder/compile';
import { emptyDocument } from '@/lib/email-builder/parse';
import { SECTIONS } from '@/lib/email-builder/sections';
import { STARTERS } from '@/lib/email-builder/starters';

const root = path.resolve(__dirname, '../..');
const bundle = path.resolve(root, '../server/resources/email-compiler/compile.cjs');

const run = (design: unknown) => JSON.parse(spawnSync('node', [bundle], { input: JSON.stringify(design), encoding: 'utf8', maxBuffer: 1e8 }).stdout);

// The server is a separate repository, so it may not be here.
describe.skipIf(!existsSync(path.resolve(root, '../server')))('the compiler on the server', () => {
  it('is up to date (if not: npm run build:email-compiler)', () => {
    expect(spawnSync('node', ['scripts/build-email-compiler.mjs', '--check'], { cwd: root }).status).toBe(0);
  });

  it.each([
    ...STARTERS.map((starter) => [starter.id, starter.create()] as const),
    ...SECTIONS.map((section) => [section.id, { ...emptyDocument(), blocks: section.create() }] as const),
  ])('makes the same email as the editor: %s', async (_, doc) => {
    const result = run(doc);
    expect(result.design).toEqual(doc);
    expect(result.html).toBe(await compileEmail(doc));
  });
});
