import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Where the API server keeps it. The two repositories sit side by side. */
export const BUNDLE_PATH = path.resolve(root, '../server/resources/email-compiler/compile.cjs');

/** The editor's compiler as one file that Node can run without installing anything. */
export async function bundleEmailCompiler() {
  const { outputFiles } = await build({
    absWorkingDir: root,
    entryPoints: ['src/email-compiler/main.ts'],
    alias: { '@': path.resolve(root, 'src') },
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'cjs',
    minify: true,
    legalComments: 'none',
    external: ['canvas'],
    banner: { js: '// Made from frontend/src/email-compiler. Do not edit: run "npm run build:email-compiler" there.' },
    write: false,
  });
  return outputFiles[0].text;
}
