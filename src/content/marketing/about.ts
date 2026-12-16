import { FREE_SENDS_PER_MONTH } from '@/content/marketing/home';

export const ABOUT_HERO = {
  eyebrow: 'About',
  title: "We're building email",
  titleMuted: 'for developers who ship.',
};

/**
 * The founder's letter. TODO(founder): name, role and city are placeholders until the founder sends them.
 * Add `photo` (a path under /public) to replace the initials.
 */
export const ABOUT_FOUNDER = {
  name: 'Your Name',
  role: 'Founder',
  city: 'Your City',
  photo: null as string | null,
  letter: [
    'I started MailVoidr because sending email from my own apps meant juggling four tools: a relay for sending, a test inbox with its own login, DNS records I copied and hoped were right, and a webhook debugger in another tab.',
    'When a customer said they never got an email, none of them could tell me what happened.',
    'So I’m building one place to send, test and trace every email, priced in Naira so the exchange rate isn’t your problem. It’s early, and I’m building it in the open. If something is missing or broken, write to me. I read every message.',
  ],
};

/** The tools the origin story names, and what each one left you with. */
export const ABOUT_BEFORE = {
  eyebrow: 'Why it exists',
  title: 'Four tools, four logins, no shared logs.',
  body: 'Each tool did its job. None of them could tell you what happened to one email from start to finish.',
  tools: [
    { name: 'A relay', detail: 'SMTP credentials', logs: 'its own logs' },
    { name: 'A test inbox', detail: 'a separate login', logs: 'its own logs' },
    { name: 'DNS scripts', detail: 'copy, paste, hope', logs: 'no logs' },
    { name: 'A webhook debugger', detail: 'another tab', logs: 'its own logs' },
  ],
  /** One example email, followed in one place. Labelled as an example on the page. */
  after: [
    { time: '09:41:02', event: 'POST /v1/mail/send', note: '202 accepted' },
    { time: '09:41:02', event: 'Sandbox', note: 'spam score 1.2 · pass' },
    { time: '09:41:03', event: 'Sent', note: 'DKIM signed' },
    { time: '09:41:04', event: 'Delivered', note: '250 OK' },
    { time: '09:41:04', event: 'Webhook email.delivered', note: '200 from your app' },
  ],
} as const;

export type ShippedStatus = 'shipped' | 'soon';

export const ABOUT_SHIPPED = {
  eyebrow: 'Built in the open',
  title: 'What works today.',
  body: 'The product is early. Everything marked shipped is live for every workspace. What isn’t built yet is marked as coming.',
  items: [
    { name: 'REST API and SMTP sending', status: 'shipped' },
    { name: 'Sandbox inbox with spam and HTML checks', status: 'shipped' },
    { name: 'Virtual inboxes', status: 'shipped' },
    { name: 'Domain verification with DKIM and SPF', status: 'shipped' },
    { name: 'Templates', status: 'shipped' },
    { name: 'Signed webhooks for 9 email events', status: 'shipped' },
    { name: 'Teams and roles', status: 'shipped' },
    { name: 'Newsletters and campaigns', status: 'shipped' },
    { name: 'Billing in Naira through Paystack', status: 'shipped' },
    { name: 'AI assistant over MCP', status: 'shipped' },
  ] satisfies { name: string; status: ShippedStatus }[],
} as const;

export const ABOUT_FOCUS = {
  eyebrow: 'How we build',
  title: 'What we care about.',
  items: [
    {
      title: 'Developer-first',
      body: 'An HTTP API, scoped keys, honest docs, and a dashboard that shows the raw send timeline, not just a green tick.',
    },
    {
      title: 'Test before live',
      body: 'A sandbox SMTP server on port 587 and virtual inboxes, so staging mail never reaches a real person or counts toward your sending volume.',
    },
    {
      title: 'Observable by default',
      body: 'Every send gets a timeline. Webhooks push the same events to your app, signed so you can check they came from us.',
    },
  ],
} as const;

export const ABOUT_FACTS = [
  [FREE_SENDS_PER_MONTH, 'free emails every month'],
  ['REST + SMTP', 'two ways to send'],
  ['9', 'email events over webhooks'],
  ['₦', 'priced in Naira, or in dollars'],
] as const;

export const ABOUT_CTA = {
  title: 'Try it in your workspace.',
  note: `${FREE_SENDS_PER_MONTH} emails free every month. No card required.`,
};
