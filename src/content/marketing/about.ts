import { FREE_SENDS_PER_MONTH } from '@/content/marketing/home';

export const ABOUT_HERO = {
  eyebrow: 'About',
  title: "We're building email",
  titleMuted: 'for developers who ship.',
  body: 'MailVoidr is one place to send, test and trace the email your app sends. It’s early, and we’re building it in the open. If something is missing or broken, write to us.',
};

/**
 * The founder's letter, not shown for now (see FounderLetter.tsx). TODO(founder): name, role and city are placeholders until the founder sends them.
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

/** The origin story: one question, asked of four separate tools, then of one log. */
export const ABOUT_STORY = {
  eyebrow: 'Why it exists',
  title: ['One question.', 'Four places to look.'],
  body: 'That was our setup. Each tool did its job, but none of them could tell us what happened to one email from start to finish.',
  question: 'Did Ada’s receipt arrive?',
  tools: [
    { name: 'SMTP relay', answer: 'I accepted it. After that, no idea.' },
    { name: 'Test inbox', answer: 'I only see test emails.' },
    { name: 'DNS records', answer: 'Copied over. Never checked.' },
    { name: 'Webhook debugger', answer: 'Nothing has reached me.' },
  ],
  answer: 'Yes, at 09:41:04.',
  timeline: [
    { time: '09:41:02', event: 'Accepted', note: '202 from the API' },
    { time: '09:41:03', event: 'Sent', note: 'Signed with DKIM' },
    { time: '09:41:04', event: 'Delivered', note: '250 OK' },
    { time: '09:41:04', event: 'Webhook', note: '200 from your app' },
  ],
} as const;

type TodayItem = { name: string; paid?: boolean };

/** `paid` means not on the Free plan. Keep in step with PlanSeeder.php. */
export const ABOUT_TODAY: { eyebrow: string; title: string; body: string; groups: { title: string; items: TodayItem[] }[] } = {
  eyebrow: 'Where we are',
  title: 'What works today.',
  body: 'The product is early, so here is exactly what you can use right now.',
  groups: [
    {
      title: 'Send',
      items: [
        { name: 'REST API and SMTP' },
        { name: 'Domains with DKIM and SPF' },
        { name: 'Newsletters and campaigns' },
        { name: 'Templates', paid: true },
      ],
    },
    {
      title: 'Test',
      items: [{ name: 'Sandbox inbox' }, { name: 'Spam score and HTML checks' }, { name: 'Virtual inboxes' }],
    },
    {
      title: 'Trace',
      items: [
        { name: 'Email logs' },
        { name: 'Webhooks for 9 events', paid: true },
        { name: 'Open and click tracking', paid: true },
        { name: 'Analytics', paid: true },
      ],
    },
    {
      title: 'Run',
      items: [{ name: 'AI assistant over MCP' }, { name: 'Pricing in Naira or dollars' }, { name: 'Team members', paid: true }],
    },
  ],
};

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

export const ABOUT_CTA = {
  title: 'Try it in your workspace.',
  note: `${FREE_SENDS_PER_MONTH} emails free every month. No card required.`,
};
