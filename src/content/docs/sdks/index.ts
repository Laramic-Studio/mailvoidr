import { links, prose, table } from '@/content/docs/builders';
import type { DocsPage } from '@/content/docs/types';
import type { SdkAvailability } from '@/types/sdk';
import { buildSdkPage, NOTES, unavailableNote, type SdkGuide } from './build';
import { GO } from './go';
import { LARAVEL } from './laravel';
import { NODE } from './node';
import { PHP } from './php';
import { PYTHON } from './python';
import { RUBY } from './ruby';
import { RUST } from './rust';
import { SPRING_BOOT } from './spring-boot';

/** In sidebar order. */
export const SDK_GUIDES: SdkGuide[] = [NODE, PYTHON, PHP, LARAVEL, GO, RUBY, RUST, SPRING_BOOT];

const buildOverview = (status: (sdk: SdkGuide) => string): DocsPage => ({
  title: 'SDKs',
  description: 'Official Mailvoidr packages for your language, so you can send email without writing API requests yourself.',
  sections: [
    table(
      'pick',
      'Pick your language',
      ['Language', 'Package', 'Status'],
      SDK_GUIDES.map((sdk) => [
        sdk.name,
        `\`${sdk.packageName}\``,
        status(sdk),
      ]),
      'Each guide covers installing the package, sending your first email, and everything else it can do.',
      SDK_GUIDES.map(({ slug }) => `/docs/${slug}`),
    ),
    prose('features', 'What every SDK can do', [
      'Send email, with your own HTML and text or with a template saved in your dashboard.',
      'Check if an email was delivered, for each recipient.',
      'Read the emails caught in your sandbox, with their content, source and spam check.',
      'Create audiences, add people to them, and save draft campaigns.',
    ]),
    prose('keys', 'One key, one setting', [
      'Every SDK can read your key from `MAILVOIDR_API_KEY`. A live key (`mailvoidr_live_…`) delivers email, and a test key (`mailvoidr_test_…`) catches it in your sandbox. Your code stays the same.',
    ]),
    prose('retries', 'Safe retries', [NOTES.retries]),
    links(
      'other',
      'Using another language?',
      [
        { href: '/docs/api-reference', label: 'Call the API directly' },
        { href: '/docs/smtp', label: 'Send over SMTP' },
      ],
      'You can use Mailvoidr from anything that can make a web request or send over SMTP.',
    ),
  ],
});

/** Pages without the "not available yet" notes, for search and page titles. */
export const SDK_PAGES: Record<string, DocsPage> = {
  sdks: buildOverview(() => ''),
  ...Object.fromEntries(SDK_GUIDES.map((sdk) => [sdk.slug, buildSdkPage(sdk, true)])),
};

export const isSdkPage = (slug: string) => slug in SDK_PAGES;

/**
 * An SDK page that says whether the package can be installed yet. While that is loading the page
 * makes no claim, and without an answer (undefined) it uses what the code knows.
 */
export function getSdkPage(slug: string, availability: SdkAvailability | 'loading' | undefined): DocsPage {
  if (availability === 'loading') return SDK_PAGES[slug];

  const isAvailable = (sdk: SdkGuide) => availability?.[sdk.slug] ?? !sdk.whileUnavailable;
  const guide = SDK_GUIDES.find((sdk) => sdk.slug === slug);
  return guide
    ? buildSdkPage(guide, isAvailable(guide))
    : buildOverview((sdk) => (isAvailable(sdk) ? 'Ready to install' : unavailableNote(sdk).title));
}
