import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { BUNDLE_PATH, bundleEmailCompiler } from './email-compiler-bundle.mjs';

const code = await bundleEmailCompiler();

// --check changes nothing and fails when the server's copy is out of date.
if (process.argv.includes('--check')) {
  process.exit(existsSync(BUNDLE_PATH) && readFileSync(BUNDLE_PATH, 'utf8') === code ? 0 : 1);
}

mkdirSync(path.dirname(BUNDLE_PATH), { recursive: true });
writeFileSync(BUNDLE_PATH, code);
console.log(`${BUNDLE_PATH} (${Math.round(code.length / 1024)} KB)`);
