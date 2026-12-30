#!/usr/bin/env node
/**
 * Runs after `vite build`. Gives every public page its own HTML file with the right
 * title, description, canonical link and share tags, so search engines and link
 * previews (X, LinkedIn, WhatsApp) see them without running JavaScript. Also writes
 * robots.txt, sitemap.xml and llms.txt.
 *
 * It also renders each page's React content to plain HTML inside #root
 * (src/prerender/render.tsx). AI crawlers such as GPTBot, ClaudeBot and
 * PerplexityBot don't run JavaScript, so without this they see an empty page.
 * Browsers with JavaScript hide that copy (see the "js" class in index.html) and
 * the app replaces it, so visitors see the app exactly as before.
 *
 *   node scripts/seo-build.mjs [outDir]     (default: dist)
 *
 * Page details come from src/content/seo.ts. Blog posts are fetched from the API
 * named by VITE_API_URL; if that fails the build still succeeds, without them.
 * New blog posts reach the sitemap on the next deploy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createServer } from 'vite';
import { preloadTags } from './page-preloads.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(root, process.argv[2] ?? 'dist');
dotenv.config({ path: path.join(root, '.env') });

const log = (msg) => console.log(`[seo] ${msg}`);

const esc = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Pages call localStorage while rendering; Node has none. */
function stubBrowserStorage() {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
    key: (i) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  };
  globalThis.localStorage ??= storage;
  globalThis.sessionStorage ??= storage;
}

async function withViteModules(fn) {
  stubBrowserStorage();
  const server = await createServer({
    root,
    configFile: path.join(root, 'vite.config.mjs'),
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
    // Load packages' ESM builds (react-router-dom's CommonJS build hides its named exports).
    // gsap ships ES modules without "type": "module", which older Node (20) can't load
    // on its own, so Vite transforms it instead.
    ssr: { resolve: { externalConditions: ['module-sync'] }, noExternal: ['gsap'] },
  });
  try {
    return await fn((file) => server.ssrLoadModule(file));
  } finally {
    await server.close();
  }
}

const api = (process.env.VITE_API_URL ?? 'https://api.mailvoidr.com/api/v1').replace(/\/$/, '');

async function get(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return (await res.json()).data;
}

/** Which SDKs can be installed, as set in the admin portal. */
async function loadSdks() {
  try {
    return Object.fromEntries((await get(`${api}/public/sdks`)).map((sdk) => [sdk.slug, sdk.is_available]));
  } catch (err) {
    console.warn(`[seo] Could not load SDK availability from ${api} (${err.message}). Using the defaults.`);
    return {};
  }
}

/** What customers said, as added in the admin portal. */
async function loadReviews() {
  try {
    return await get(`${api}/public/reviews`);
  } catch (err) {
    console.warn(`[seo] Could not load reviews from ${api} (${err.message}). Skipping them.`);
    return [];
  }
}

async function loadBlogPosts() {
  try {
    const list = await get(`${api}/public/blog`);
    if (!Array.isArray(list)) return { list: [], posts: [] };
    const posts = (
      await Promise.all(list.map((p) => get(`${api}/public/blog/${encodeURIComponent(p.slug)}`).catch(() => null)))
    ).filter(Boolean);
    return { list, posts };
  } catch (err) {
    console.warn(`[seo] Could not load blog posts from ${api} (${err.message}). Skipping them.`);
    return { list: [], posts: [] };
  }
}

/** Keeps the words and links; drops drawings, scripts and styling to keep the file small. */
function cleanHtml(html) {
  return html
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<(script|style|canvas)[\s\S]*?<\/\1>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s(class|style|data-[\w-]+|tabindex)="[^"]*"/g, '')
    .replace(/>\s+</g, '> <');
}

function headFor(meta, seo) {
  const url = seo.absoluteUrl(meta.path);
  const image = meta.image || seo.DEFAULT_IMAGE;
  const type = meta.type ?? 'website';
  const lines = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    `<meta name="robots" content="${meta.noindex ? 'noindex, nofollow' : 'index, follow'}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:site_name" content="${esc(seo.SITE_NAME)}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
  ];
  if (type === 'article' && meta.publishedAt) {
    lines.push(`<meta property="article:published_time" content="${esc(meta.publishedAt)}" />`);
  }
  if (meta.ld) {
    // "<" escaped so text in a post can never close the script tag.
    const json = JSON.stringify(meta.ld).replace(/</g, '\\u003c');
    lines.push(`<script type="application/ld+json" data-page-ld>${json}</script>`);
  }
  return lines.map((l) => `    ${l}`).join('\n');
}

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
const EMPTY_ROOT = '<div id="root"></div>';
/** Page text from an earlier run on the same folder, so running twice is safe. */
const OLD_PAGE_TEXT = /<div id="root"><div id="seo-page">[\s\S]*?<!--\/seo-page--><\/div>/;

function writePage(template, meta, seo, body) {
  let html = template.replace(SEO_BLOCK, `<!-- seo:start -->\n${headFor(meta, seo)}\n${preloadTags(outDir, meta.path)}    <!-- seo:end -->`);
  if (body) html = html.replace(EMPTY_ROOT, `<div id="root"><div id="seo-page">${body}</div><!--/seo-page--></div>`);
  const file = meta.path === '/' ? path.join(outDir, 'index.html') : path.join(outDir, meta.path.slice(1), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

function llmsTxt(seo, pages) {
  const list = (items) => items.map((p) => `- [${p.path === '/' ? 'Home' : p.title.replace(/ \| Mailvoidr( Docs)?$/, '')}](${seo.absoluteUrl(p.path)}): ${p.description}`).join('\n');
  const main = pages.filter((p) => !p.path.startsWith('/docs') && !p.path.startsWith('/blog/'));
  const docs = pages.filter((p) => p.path.startsWith('/docs'));
  const guides = pages.filter((p) => p.path.startsWith('/blog/'));
  return [
    '# Mailvoidr',
    '',
    `> ${seo.STATIC_PAGES[0].description}`,
    '',
    'Mailvoidr is one place to write, test, send and keep track of every email, for people who write code and people who don\'t. App emails (receipts, password resets, invites) go out through a REST API or SMTP; newsletters are written and sent from the dashboard with subscriber lists and sign-up forms. A sandbox inbox catches test emails and checks them for spam before anyone real gets them. Plans are paid in dollars or in Naira.',
    '',
    `AI coding agents: to add Mailvoidr to a project, read ${seo.absoluteUrl('/setup.md')} and follow it.`,
    '',
    '## Main pages',
    list(main),
    '',
    '## Docs',
    list(docs),
    ...(guides.length ? ['', '## Guides', list(guides)] : []),
    '',
  ].join('\n');
}

function blogMeta(post, seo) {
  const pagePath = `/blog/${post.slug}`;
  return {
    path: pagePath,
    title: `${post.title} | ${seo.SITE_NAME}`,
    description: post.excerpt ?? '',
    image: post.cover_url || undefined,
    type: 'article',
    publishedAt: post.published_at,
    ld: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.excerpt ?? '',
      ...(post.cover_url ? { image: post.cover_url } : {}),
      ...(post.published_at ? { datePublished: post.published_at } : {}),
      author: post.author ? { '@type': 'Person', name: post.author } : { '@type': 'Organization', name: seo.SITE_NAME },
      publisher: { '@type': 'Organization', name: seo.SITE_NAME },
      mainEntityOfPage: seo.absoluteUrl(pagePath),
    },
  };
}

function sitemap(pages, seo) {
  const urls = pages.map((p) => {
    const lastmod = p.publishedAt ? `\n    <lastmod>${p.publishedAt.slice(0, 10)}</lastmod>` : '';
    return `  <url>\n    <loc>${esc(seo.absoluteUrl(p.path))}</loc>${lastmod}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

function robots(seo) {
  const disallow = seo.PRIVATE_PREFIXES.map((p) => `Disallow: ${p}`).join('\n');
  return `User-agent: *\nAllow: /\n${disallow}\n\nSitemap: ${seo.SITE_URL}/sitemap.xml\n`;
}

const indexFile = path.join(outDir, 'index.html');
if (!fs.existsSync(indexFile)) {
  console.error(`[seo] ${indexFile} is missing. Run vite build first.`);
  process.exit(1);
}
const template = fs.readFileSync(indexFile, 'utf8').replace(OLD_PAGE_TEXT, EMPTY_ROOT);
if (!SEO_BLOCK.test(template) || !template.includes(EMPTY_ROOT)) {
  console.error('[seo] index.html needs a <!-- seo:start --> … <!-- seo:end --> block and an empty <div id="root"></div>.');
  process.exit(1);
}

const [blog, sdks, reviews] = await Promise.all([loadBlogPosts(), loadSdks(), loadReviews()]);

const { seo, bodies } = await withViteModules(async (load) => {
  const mod = await load('/src/content/seo.ts');
  const seo = { ...mod, docs: mod.docsPages() };
  const paths = [...seo.STATIC_PAGES, ...seo.docs].map((p) => p.path).concat(blog.posts.map((p) => `/blog/${p.slug}`));

  const bodies = new Map();
  try {
    const { renderPage } = await load('/src/prerender/render.tsx');
    for (const p of paths) {
      try {
        bodies.set(p, cleanHtml(renderPage(p, blog, sdks, reviews)));
      } catch (err) {
        console.warn(`[seo] Could not render ${p} (${err.message}). It keeps an empty page for crawlers.`);
      }
    }
  } catch (err) {
    console.warn(`[seo] Page rendering is unavailable (${err.message}). Pages keep their titles but no text.`);
  }
  return { seo, bodies };
});

const pages = [...seo.STATIC_PAGES, ...seo.docs, ...blog.posts.map((p) => blogMeta(p, seo))];

for (const meta of pages) writePage(template, meta, seo, bodies.get(meta.path));
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap(pages, seo));
fs.writeFileSync(path.join(outDir, 'robots.txt'), robots(seo));
fs.writeFileSync(path.join(outDir, 'llms.txt'), llmsTxt(seo, pages));

log(
  `Wrote ${pages.length} pages (${blog.posts.length} blog posts, ${bodies.size} with page text), sitemap.xml, robots.txt and llms.txt to ${path.relative(root, outDir)}/`,
);
