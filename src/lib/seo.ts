import { absoluteUrl, DEFAULT_IMAGE, SITE_NAME, type PageMeta } from '@/content/seo';

function setMeta(attr: 'name' | 'property', key: string, content: string | null) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (content === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

/** Puts a page's title, description, canonical link and share tags in <head>. */
export function applyPageMeta(meta: PageMeta) {
  const url = absoluteUrl(meta.path);
  const image = meta.image || DEFAULT_IMAGE;

  document.title = meta.title;
  setMeta('name', 'description', meta.description);
  setMeta('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');
  setCanonical(url);

  setMeta('property', 'og:site_name', SITE_NAME);
  setMeta('property', 'og:type', meta.type ?? 'website');
  setMeta('property', 'og:url', url);
  setMeta('property', 'og:title', meta.title);
  setMeta('property', 'og:description', meta.description);
  setMeta('property', 'og:image', image);
  setMeta('property', 'article:published_time', meta.type === 'article' && meta.publishedAt ? meta.publishedAt : null);

  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', meta.title);
  setMeta('name', 'twitter:description', meta.description);
  setMeta('name', 'twitter:image', image);
}

/** The page's own schema.org data (e.g. a blog post), or null to remove it. */
export function setStructuredData(data: Record<string, unknown> | null) {
  let el = document.head.querySelector<HTMLScriptElement>('script[data-page-ld]');
  if (data === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.dataset.pageLd = '';
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}
