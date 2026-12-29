import { ourPrice, OURS, STRENGTHS } from './shared';
import type { Comparison } from './types';

/** Mailgun's site blocks automated reads. These facts come from screenshots of its pricing page. */
export const MAILGUN: Comparison = {
  slug: 'mailgun',
  name: 'Mailgun',
  summary: 'Paid plans from $3 instead of $15, with a longer email history.',
  hero: 'Send 50,000 app emails for $15 a month instead of $35, and look back at them for 30 days instead of 5.',
  seo: {
    title: 'Mailvoidr vs Mailgun: a Mailgun alternative from $3 a month',
    description:
      'No daily limit on the free plan, paid plans from $3 a month, and a longer email history. See how Mailvoidr compares with Mailgun.',
  },
  rows: [
    { label: 'Free plan', ours: OURS.free, theirs: '3,000 emails a month, up to 100 a day' },
    { label: '10,000 app emails', ours: ourPrice(10_000), theirs: '$15 a month' },
    { label: '50,000 app emails', ours: ourPrice(50_000), theirs: '$35 a month' },
    { label: '10,000 extra emails', ours: OURS.extra, theirs: 'From $18 on Basic, $13 on Foundation' },
    { label: 'Email history', ours: OURS.history, theirs: '1 day on Free and Basic, 5 on Foundation' },
    { label: 'Domains on the first paid plan', ours: '3, for $3 a month', theirs: '1, for $15 a month' },
    { label: 'Adding your team', ours: 'From Lite, $3 a month', theirs: 'From Foundation, $35 a month' },
  ],
  strengths: [STRENGTHS.noDailyLimit, STRENGTHS.history, STRENGTHS.oneBill, STRENGTHS.naira],
  faq: [
    [
      'Is Mailvoidr cheaper than Mailgun?',
      `Yes, at the volumes we compared. 10,000 app emails a month is ${ourPrice(10_000)} against $15, and 50,000 is ${ourPrice(50_000)} against $35.`,
    ],
    [
      'How long can I look back at my emails?',
      'Mailvoidr keeps your email history for 7 days on Free, 14 on Lite and 30 on Starter. Mailgun lists 1 day on Free and Basic, and 5 on Foundation.',
    ],
    [
      'How do I move from Mailgun?',
      'Verify your domain in Mailvoidr, then change the SMTP settings in your app or swap the API call. Send to the test inbox first to check that everything looks right.',
    ],
  ],
  sources: [{ label: 'Mailgun pricing', href: 'https://www.mailgun.com/pricing/' }],
};
