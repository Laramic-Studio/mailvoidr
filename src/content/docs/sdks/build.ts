import { code, links, prose, table } from '@/content/docs/builders';
import type { DocsPage, DocsSection } from '@/content/docs/types';

/** One code example. `note` is the sentence above it. */
interface Example {
  code: string;
  note?: string;
}

export interface SdkGuide {
  /** Page address: /docs/{slug}. */
  slug: string;
  /** Name in the sidebar, e.g. "Go". */
  name: string;
  packageName: string;
  /** Code language of the examples. */
  language: string;
  description: string;
  /** What it needs to run, and anything special about it. */
  intro: string[];
  install: Example & { language?: string };
  /**
   * Shown while the SDK is switched off in the admin portal (Content → SDKs). Also the answer
   * when the server can't be reached: an SDK with this text counts as not available.
   */
  whileUnavailable?: { title: string; body: string; code: string };
  setup?: Example & { language?: string };
  send: Example;
  attachments: Example;
  template: Example;
  status: Example;
  idempotency: Example;
  batch: Example;
  /** Sections only this SDK has. */
  extras?: DocsSection[];
  sandbox: Example;
  newsletter: Example;
  errors: Example;
  options: Example;
  /** Every method: [method, what it does, key it needs]. */
  methods: [method: string, does: string, key: 'Live' | 'Test' | 'Any'][];
  repo: string;
}

function example(id: string, title: string, language: string, { code: text, note }: Example) {
  return code(id, title, language, text, note);
}

const NOT_AVAILABLE = {
  title: 'Not available yet',
  body: 'This package is not ready to install yet. Until then, you can call the API directly.',
};

/** What to say when an SDK can't be installed yet. */
export const unavailableNote = (sdk: SdkGuide) => sdk.whileUnavailable ?? NOT_AVAILABLE;

/** Every SDK page has the same order, so people who switch language know where to look. */
export function buildSdkPage(sdk: SdkGuide, available: boolean): DocsPage {
  const show = (id: string, title: string, item: Example) => example(id, title, sdk.language, item);
  const note = available ? undefined : unavailableNote(sdk);
  const githubInstall = available ? undefined : sdk.whileUnavailable?.code;

  return {
    title: `${sdk.name} SDK`,
    description: sdk.description,
    sections: [
      prose(
        'intro',
        'Before you start',
        sdk.intro,
        note && { title: note.title, body: note.body },
      ),
      code('install', 'Install', sdk.install.language ?? 'bash', sdk.install.code, sdk.install.note),
      ...(githubInstall ? [code('install-github', 'Install from GitHub', 'bash', githubInstall)] : []),
      ...(sdk.setup ? [example('setup', 'Set up', sdk.setup.language ?? sdk.language, sdk.setup)] : []),
      show('send', 'Send an email', sdk.send),
      show('attachments', 'Attach files', sdk.attachments),
      show('template', 'Send a template', sdk.template),
      show('status', 'Check delivery', sdk.status),
      show('idempotency', 'Avoid double sends', sdk.idempotency),
      show('batch', 'Send many emails at once', sdk.batch),
      ...(sdk.extras ?? []),
      show('sandbox', 'Test in the sandbox', sdk.sandbox),
      show('newsletter', 'Audiences and campaigns', sdk.newsletter),
      show('errors', 'Handle errors', sdk.errors),
      show('options', 'Options', sdk.options),
      table(
        'methods',
        'Everything it can do',
        ['Method', 'What it does', 'Key'],
        sdk.methods.map((row) => [...row]),
        'Live keys start with `mailvoidr_live_` and test keys with `mailvoidr_test_`.',
      ),
      links('next', 'Next steps', [
        { href: '/docs/batching', label: 'Batch limits and status codes' },
        { href: sdk.repo, label: 'Source code on GitHub' },
        { href: '/docs/verify-domain', label: 'Verify your sending domain' },
        { href: '/docs/errors', label: 'Errors and rate limits' },
        { href: '/docs/sdks', label: 'All SDKs' },
      ]),
    ],
  };
}

/** Sentences that are true for every SDK. */
export const NOTES = {
  send: 'The `from` domain must be verified in your workspace. With a test key any address works, because nothing is delivered.',
  attachments:
    'Files can be up to 10 MB in total per email, or per batch. To show a picture inside your HTML, give it a content ID and use that as the image source, like `<img src="cid:logo">`.',
  template: 'Use a template saved in your dashboard instead of writing the content in code.',
  status: 'Shows the overall status and the state of each recipient. Needs a live key.',
  idempotency:
    'Give a send your own unique key. If you send again with the same key within 24 hours, you get the first result back and no second email goes out.',
  batch:
    'Send up to 100 separate emails in one request. Each one is checked on its own, so look through the results for any that were refused. If the connection drops, send the same batch again with the same key: emails that already went out are not sent twice.',
  sandbox: 'With a test key, every email is caught in your sandbox and never reaches a real inbox.',
  newsletter:
    'Needs a live key with the `audiences.write` and `campaigns.write` scopes. New people get a confirmation email first, unless you turn double opt-in off. Campaigns are saved as drafts, and you send them from the dashboard.',
  retries:
    'Requests are retried up to 2 times after a network error, a 429 or a server error. Only reads and sends with an idempotency key are retried, so an email never goes out twice by accident.',
};

/** Method table shared by SDKs that group calls the same way (emails, audiences, campaigns, sandbox). */
export function groupedMethods(name: (group: string, method: string) => string): SdkGuide['methods'] {
  return [
    [name('emails', 'send'), 'Send an email or a template', 'Any'],
    [name('emails', 'sendBatch'), 'Send up to 100 separate emails at once', 'Any'],
    [name('emails', 'get'), 'Delivery status of one email', 'Live'],
    [name('audiences', 'create'), 'Create an audience', 'Live'],
    [name('audiences', 'addSubscriber'), 'Add a person to an audience', 'Live'],
    [name('campaigns', 'create'), 'Save a draft campaign', 'Live'],
    [name('sandbox', 'get'), 'Sandbox inbox and its SMTP details', 'Test'],
    [name('sandbox', 'send'), 'Put an email straight in the sandbox', 'Test'],
    [name('sandbox.messages', 'list'), 'List and search caught emails', 'Test'],
    [name('sandbox.messages', 'get'), 'One caught email with its content and spam check', 'Test'],
    [name('sandbox.messages', 'raw'), 'Full source of a caught email', 'Test'],
    [name('sandbox.messages', 'markAllRead'), 'Mark all caught emails as read', 'Test'],
    [name('sandbox.messages', 'clear'), 'Delete all caught emails', 'Test'],
  ];
}

export const snake = (text: string) => text.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
export const pascal = (text: string) => text.replace(/(^|\.)([a-z])/g, (_, dot: string, letter: string) => dot + letter.toUpperCase());
