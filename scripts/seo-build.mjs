#!/usr/bin/env node
/**
 * Runs after `vite build`. Gives every public page its own HTML file with the right
 * title, description, canonical link and share tags, so search engines and link
 * previews (X, LinkedIn, WhatsApp) see them without running JavaScript. Also writes
 * robots.txt and sitemap.xml.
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

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.resolve(root, process.argv[2] ?? 'dist');
dotenv.config({ path: path.join(root, '.env') });

const log = (msg) => console.log(`[seo] ${msg}`);

const esc = (text) =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function loadSeo() {
  const server = await createServer({
    root,
    configFile: path.join(root, 'vite.config.mjs'),
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null },
    appType: 'custom',
  });
  try {
    const mod = await server.ssrLoadModule('/src/content/seo.ts');
    return { ...mod, docs: mod.docsPages() };
  } finally {
    await server.close();
  }
}

async function loadBlogPosts() {
  const api = (process.env.VITE_API_URL ?? 'https://api.mailvoidr.com/api/v1').replace(/\/$/, '');
  try {
    const res = await fetch(`${api}/public/blog`, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { data } = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.warn(`[seo] Could not load blog posts from ${api} (${err.message}). Skipping them.`);
    return [];
  }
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

function writePage(template, meta, seo) {
  const html = template.replace(SEO_BLOCK, `<!-- seo:start -->\n${headFor(meta, seo)}\n    <!-- seo:end -->`);
  const file = meta.path === '/' ? path.join(outDir, 'index.html') : path.join(outDir, meta.path.slice(1), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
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
const template = fs.readFileSync(indexFile, 'utf8');
if (!SEO_BLOCK.test(template)) {
  console.error('[seo] index.html has no <!-- seo:start --> … <!-- seo:end --> block.');
  process.exit(1);
}

const seo = await loadSeo();
const posts = await loadBlogPosts();
const pages = [...seo.STATIC_PAGES, ...seo.docs, ...posts.map((p) => blogMeta(p, seo))];

for (const meta of pages) writePage(template, meta, seo);
fs.writeFileSync(path.join(outDir, 'sitemap.xml'), sitemap(pages, seo));
fs.writeFileSync(path.join(outDir, 'robots.txt'), robots(seo));

log(`Wrote ${pages.length} pages (${posts.length} blog posts), sitemap.xml and robots.txt to ${path.relative(root, outDir)}/`);
