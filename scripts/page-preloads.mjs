/**
 * Each page's code is its own set of files (src/routes/pages.ts). Without a hint the browser
 * finds them only after the main file has run. These tags let it fetch them side by side.
 */
import fs from 'node:fs';
import path from 'node:path';

const ENTRY = 'index.html';

/** Page name in src/pages/marketing, for addresses that don't simply match it. */
const MARKETING = { '/': 'Home' };

function sourceFor(pagePath) {
  if (pagePath === '/docs') return 'src/pages/docs/DocsLanding.tsx';
  if (pagePath.startsWith('/docs/')) return 'src/pages/docs/DocsArticle.tsx';
  if (pagePath.startsWith('/blog/')) return 'src/pages/marketing/BlogPost.tsx';
  if (pagePath.startsWith('/compare/')) return 'src/pages/marketing/ComparePage.tsx';
  const name = MARKETING[pagePath] ?? pagePath.charAt(1).toUpperCase() + pagePath.slice(2);
  return `src/pages/marketing/${name}.tsx`;
}

/** A chunk and everything it needs, without what the main file already brings. */
function collect(manifest, key, seen) {
  if (seen.has(key) || !manifest[key]) return seen;
  seen.add(key);
  for (const next of manifest[key].imports ?? []) collect(manifest, next, seen);
  return seen;
}

export function preloadTags(outDir, pagePath) {
  const file = path.join(outDir, '.vite/manifest.json');
  if (!fs.existsSync(file)) return '';
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  const source = sourceFor(pagePath);
  if (!manifest[source]) {
    console.warn(`[seo] No built file for ${pagePath} (${source}). It loads a little slower.`);
    return '';
  }

  const main = collect(manifest, ENTRY, new Set());
  const files = [...collect(manifest, source, new Set())].filter((k) => !main.has(k)).map((k) => `/${manifest[k].file}`);

  // The server answers with the homepage's file for the dashboard and sign-in too, so there it checks the address first.
  if (pagePath === '/') {
    return `    <script>if(location.pathname==="/")${JSON.stringify(files)}.forEach(function(f){var l=document.createElement("link");l.rel="modulepreload";l.crossOrigin="";l.href=f;document.head.appendChild(l)})</script>\n`;
  }
  return files.map((f) => `    <link rel="modulepreload" crossorigin href="${f}" />\n`).join('');
}
