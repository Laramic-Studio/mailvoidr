import { FREE_SENDS_PER_MONTH } from './home';

/** Homepage hero: the message in the middle, one email's whole journey drawn below it. */
export const HOME_HERO_COPY = {
  title: 'Write, test and send every email from one place',
  subtitle:
    'Receipts, password resets, welcome emails and updates to your list. Send them from the dashboard or from your own code, and see what happened to every one.',
  primaryCta: 'Start sending free',
  note: `${FREE_SENDS_PER_MONTH} emails free every month. No card required.`,
  agentCta: 'Copy agent setup',
  agentCopied: 'Copied. Paste it to your AI',
  /** What the agent button copies: a prompt for any AI coding assistant. */
  agentPrompt: `Read https://mailvoidr.com/setup.md and follow it to set up Mailvoidr for sending email in this project.`,
} as const;

export const HERO_FLOW = {
  label:
    'One email sent with MailVoidr: a test copy is caught and checked for spam, the real one is queued, sent, delivered and opened, and an AI assistant answers questions about it.',
  request: {
    title: 'Your email',
    status: 'Accepted',
    rows: [
      ['From', 'orders@yourshop.com'],
      ['To', 'ada@example.com'],
      ['Subject', 'Your order is confirmed'],
      ['Sent from', 'Dashboard, API or SMTP'],
    ],
  },
  sandbox: {
    title: 'Test copy',
    chip: 'Safe',
    score: 1.2,
    rows: [
      ['Sender check', 'Passed'],
      ['Signature', 'Passed'],
      ['Text version', 'Included'],
    ],
    note: 'Caught here. No real person gets it.',
  },
  live: {
    title: 'Real email',
    chip: 'Live',
    timeline: [
      ['09:41', 'Queued'],
      ['09:41', 'Sent'],
      ['09:41', 'Delivered'],
      ['09:58', 'Opened'],
    ],
    note: 'Your app can be told at every step.',
  },
} as const;

export type FlowFocus = 'request' | 'sandbox' | 'score' | 'checks' | 'delivered' | 'opened' | 'app' | null;
export type HeroReply = { match: readonly string[]; tool?: string; focus: FlowFocus; text: string };

const HERO_REPLIES: readonly HeroReply[] = [
  { match: ['bounce', 'fail', 'error', 'reject'], tool: 'Checked the email log', focus: 'delivered', text: 'No. It was delivered on the first try.' },
  { match: ['open', 'read', 'seen', 'view'], tool: 'Checked the email log', focus: 'opened', text: 'Yes. Ada opened it at 09:58, 17 minutes after it arrived.' },
  { match: ['spam', 'score', 'junk'], tool: 'Checked the test copy', focus: 'score', text: 'It scored 1.2 out of 10 on the test copy. Lower is better, so it passed.' },
  { match: ['spf', 'dkim', 'dns', 'domain', 'auth', 'sign', 'verif', 'sender'], tool: 'Checked your domains', focus: 'checks', text: 'Both sender checks passed for yourshop.com, so inboxes can tell it really came from you.' },
  { match: ['webhook', 'hook', 'notif', 'my app', 'endpoint'], tool: 'Checked your app updates', focus: 'app', text: 'Yes. Your app was told when it was delivered, and it answered.' },
  { match: ['test', 'sandbox', 'catch'], tool: 'Checked the test copy', focus: 'sandbox', text: 'The test copy was caught, so nobody received it. It passed the spam check and both sender checks.' },
  { match: ['deliver', 'arriv', 'reach', 'land', 'status', 'receiv', 'inbox', 'get there', 'sent'], tool: 'Checked the email log', focus: 'delivered', text: 'Yes. It was delivered at 09:41, about a second after it was sent.' },
  { match: ['send', 'resend', 'again', 'another'], focus: 'request', text: 'I can send it again. I show you the email first and only send it once you say so.' },
  { match: ['mcp', 'claude', 'cursor', 'chatgpt', 'assistant', 'agent'], focus: null, text: 'You can connect Claude, ChatGPT or Cursor to MailVoidr and ask about your emails like this.' },
  { match: ['hi', 'hello', 'hey', 'thank'], focus: null, text: 'Hi. Ask me if this email arrived, if it was opened, or how it did on the spam check.' },
];

const FALLBACK: HeroReply = {
  match: [],
  focus: null,
  text: 'This example only knows about one email. Try asking if it arrived, if it was opened, or how it did on the spam check.',
};

export const HERO_CHAT = {
  title: 'Ask your AI assistant',
  ask: 'Did the order email reach Ada?',
  tool: 'Checked the email log',
  answer: 'Yes. It arrived at 09:41 and she opened it at 09:58.',
  placeholder: 'Ask about this email',
  suggestions: ['Was it opened?', 'Is it spam?', 'Did my app hear back?', 'Did it bounce?'],
} as const;

/** The example answer for a question. First match wins. */
export function heroReply(question: string): HeroReply {
  const q = question.toLowerCase();
  return HERO_REPLIES.find((r) => r.match.some((m) => q.includes(m))) ?? FALLBACK;
}
