import { DOCS_NAV_FLAT } from '@/content/docs/nav';
import { getDocsPage } from '@/content/docs/pages';
import { COMPARE_INDEX, comparisonPath, COMPARISONS } from '@/content/marketing/compare';

/**
 * Search and share details for every public page. The browser applies them on each
 * route change (RouteMeta), and scripts/seo-build.mjs writes them into a separate
 * HTML file per page at build time, with robots.txt and sitemap.xml.
 */

export const SITE_URL = 'https://mailvoidr.com';
export const SITE_NAME = 'Mailvoidr';
export const DEFAULT_IMAGE = `${SITE_URL}/media/og-image.png`;

export interface PageMeta {
  title: string;
  description: string;
  /** Path on SITE_URL, starting with "/". */
  path: string;
  image?: string;
  type?: 'website' | 'article';
  /** For articles: ISO date. */
  publishedAt?: string | null;
  noindex?: boolean;
}

const HOME_TITLE = 'Mailvoidr | Write, test and send every email in one place';

/** Public pages, in the order they appear in the sitemap. */
export const STATIC_PAGES: PageMeta[] = [
  {
    path: '/',
    title: HOME_TITLE,
    description:
      'Send receipts, password resets, welcome emails and newsletters from the dashboard or your own code. Test every email first. 3,000 emails free every month.',
  },
  {
    path: '/features',
    title: 'Features | Mailvoidr',
    description:
      'Send with an API or SMTP, catch test emails before anyone gets them, run newsletters with sign-up forms, and see what happened to every email.',
  },
  {
    path: '/pricing',
    title: 'Pricing | Mailvoidr',
    description:
      'Start free with 3,000 emails every month, no card required. Pay as you grow, in dollars or in Naira with your local card.',
  },
  {
    path: '/compare',
    title: 'Compare Mailvoidr with SendGrid, Brevo, Mailgun and Resend',
    description: COMPARE_INDEX.subtitle,
  },
  ...COMPARISONS.map(({ slug, seo }) => ({ path: comparisonPath(slug), ...seo })),
  {
    path: '/blog',
    title: 'Guides | Mailvoidr',
    description: 'Plain-language guides to sending email that arrives: newsletters, app emails, domains, spam and more.',
  },
  {
    path: '/docs',
    title: 'Docs | Mailvoidr',
    description:
      'Send from the REST API or SMTP relay, capture test mail in a sandbox inbox, and trace every delivery with logs and webhooks.',
  },
  {
    path: '/about',
    title: 'About | Mailvoidr',
    description:
      'Mailvoidr is one place to write, test, send and keep track of every email, whether you write code or not.',
  },
  {
    path: '/enterprise',
    title: 'Enterprise | Mailvoidr',
    description:
      'Custom pricing above 1M emails a month, higher send limits, and hands-on help setting up your domains and first integration.',
  },
  {
    path: '/changelog',
    title: "What's new | Mailvoidr",
    description: 'New features and improvements in Mailvoidr, in plain words.',
  },
  {
    path: '/status',
    title: 'Status | Mailvoidr',
    description: 'Whether Mailvoidr is working right now, with uptime and past incidents.',
  },
  {
    path: '/contact',
    title: 'Contact | Mailvoidr',
    description: 'Questions about sending, pricing or your account? Get in touch with the Mailvoidr team.',
  },
  {
    path: '/careers',
    title: 'Careers | Mailvoidr',
    description: "No open roles are listed right now, but we'd still like to hear from you. Tell us what you're good at.",
  },
  {
    path: '/terms',
    title: 'Terms of Service | Mailvoidr',
    description: 'The terms that apply when you use Mailvoidr.',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | Mailvoidr',
    description: 'What data Mailvoidr collects, why, and how we keep it safe.',
  },
];

/** Sign-in pages: fine to reach, but they add nothing to search results. */
const AUTH_PATHS = ['/login', '/register', '/forgot-password', '/verify-reset-code', '/reset-password'];

/** Signed-in, one-off or token pages search engines should never list. */
export const PRIVATE_PREFIXES = [
  '/dashboard',
  '/onboarding',
  '/workspaces',
  '/connect',
  '/verify-email',
  '/2fa',
  '/auth/',
  '/invite',
  '/subscribe/',
  '/confirm/',
  '/unsubscribe/',
  '/unsubscribed/',
  '/preferences/',
  '/v3',
];

const strip = (text: string) => text.replace(/`/g, '');

export function docsPages(): PageMeta[] {
  return DOCS_NAV_FLAT.map(({ slug }) => {
    const page = getDocsPage(slug);
    return {
      path: `/docs/${slug}`,
      title: `${strip(page.title)} | Mailvoidr Docs`,
      description: strip(page.description),
    };
  });
}

/** Details for a path, or null for blog posts (their page sets them once the post loads). */
export function metaForPath(pathname: string): PageMeta | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (path.startsWith('/blog/')) return null;

  const known = STATIC_PAGES.find((p) => p.path === path) ?? docsPages().find((p) => p.path === path);
  if (known) return known;

  const home = STATIC_PAGES[0];
  if (AUTH_PATHS.includes(path)) {
    const name = path.slice(1).replace(/-/g, ' ');
    return { ...home, path, title: `${name.charAt(0).toUpperCase()}${name.slice(1)} | Mailvoidr`, noindex: true };
  }
  return { ...home, path, title: SITE_NAME, noindex: true };
}

export function absoluteUrl(path: string): string {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}
