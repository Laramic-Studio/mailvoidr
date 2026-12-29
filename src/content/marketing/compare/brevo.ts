import { nairaRow, ourPrice, OURS, STRENGTHS } from './shared';
import type { Comparison } from './types';

export const BREVO: Comparison = {
  slug: 'brevo',
  name: 'Brevo',
  summary: 'More emails and more subscribers for less.',
  hero: 'Send 50,000 app emails for $15 a month instead of $56, and keep as many subscribers as you like on any paid plan.',
  seo: {
    title: 'Mailvoidr vs Brevo: a Brevo alternative that costs less',
    description:
      'Paid plans from $3 a month, no subscriber limit on paid plans, and subject line tests for everyone. See how Mailvoidr compares with Brevo.',
  },
  rows: [
    { label: 'First paid plan', ours: OURS.firstPaid, theirs: '$9 a month for 5,000 emails' },
    { label: '10,000 emails', ours: ourPrice(10_000), theirs: '$17 a month' },
    { label: '50,000 emails', ours: ourPrice(50_000), theirs: '$56 a month' },
    { label: '100,000 emails', ours: ourPrice(100_000), theirs: '$82 a month' },
    { label: 'Subscribers', ours: '3,000 on Free, no limit on paid plans', theirs: '500 on the 5,000-email plan, 1,500 on the 10,000-email plan' },
    { label: 'Test two subject lines', ours: 'On every plan', theirs: 'From Standard, $18 a month' },
    { label: 'No logo in your emails', ours: 'On every plan', theirs: 'Included from Standard, $18 a month' },
    { label: 'People on your team', ours: '2 on Lite, 5 on Starter', theirs: '1 on Starter, up to 3 on Standard' },
    nairaRow('Naira is not one of its listed currencies'),
  ],
  strengths: [STRENGTHS.subscribers, STRENGTHS.subjectLines, STRENGTHS.oneBill, STRENGTHS.naira],
  faq: [
    [
      'Is Mailvoidr cheaper than Brevo?',
      `Yes, at every size we compared. 50,000 app emails a month is ${ourPrice(50_000)} with Mailvoidr and $56 on Brevo Starter. Our prices cover app emails, and newsletters don't count toward them.`,
    ],
    [
      'Can I send a newsletter to my whole list on day one?',
      'Not always. New Mailvoidr workspaces start by sending newsletters to a few people at a time, and that grows as you go. It protects your emails from landing in spam.',
    ],
    [
      'How do I move my subscribers from Brevo?',
      'Export your contacts from Brevo as a file, then import that file into a list in Mailvoidr. Only bring people who agreed to hear from you.',
    ],
  ],
  sources: [
    { label: 'Brevo pricing', href: 'https://www.brevo.com/pricing/' },
    { label: 'Brevo pricing reference', href: 'https://www.brevo.com/pricing.md' },
  ],
};
