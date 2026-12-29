import { nairaRow, ourPrice, OURS, STRENGTHS } from './shared';
import type { Comparison } from './types';

export const RESEND: Comparison = {
  slug: 'resend',
  name: 'Resend',
  summary: 'No daily limit, newsletters included, and a lower bill as you grow.',
  hero: 'The free plan has 3,000 emails with no daily limit. Newsletters are included, and a million emails costs $179 a month instead of $650.',
  seo: {
    title: 'Mailvoidr vs Resend: a Resend alternative with no daily limit',
    description:
      'No daily limit on the free plan, newsletters included, and a lower price at every volume. See how Mailvoidr compares with Resend.',
  },
  rows: [
    { label: 'Free plan', ours: OURS.free, theirs: '3,000 emails a month, up to 100 a day' },
    { label: 'First paid plan', ours: OURS.firstPaid, theirs: '$20 a month for 50,000 emails' },
    { label: '50,000 app emails', ours: ourPrice(50_000), theirs: '$20 a month' },
    { label: '500,000 app emails', ours: ourPrice(500_000), theirs: '$350 a month' },
    { label: '1 million app emails', ours: ourPrice(1_000_000), theirs: '$650 a month' },
    { label: '10,000 extra emails', ours: OURS.extra, theirs: '$9 on Pro' },
    { label: 'Free newsletter subscribers', ours: '3,000', theirs: '1,000' },
    { label: 'More subscribers', ours: 'No limit on any paid plan', theirs: 'A separate plan, from $40 a month for 5,000' },
    { label: 'Paying yearly', ours: 'Two months free', theirs: 'Monthly billing only, unless you talk to sales' },
    nairaRow('Prices listed in US dollars'),
  ],
  strengths: [STRENGTHS.noDailyLimit, STRENGTHS.oneBill, STRENGTHS.testInbox, STRENGTHS.naira],
  faq: [
    [
      'Is Mailvoidr cheaper than Resend?',
      `Yes, at every volume we compared. 50,000 app emails a month is ${ourPrice(50_000)} against $20, and a million is ${ourPrice(1_000_000)} against $650.`,
    ],
    [
      'Does Mailvoidr limit how fast I can send?',
      'There is a limit per minute: 5 emails on Free, 30 on Lite and 60 on Starter, rising to 1,000 on Scale. There is no daily limit on app emails.',
    ],
    [
      'How do I move from Resend?',
      'Verify your domain in Mailvoidr, then change the SMTP settings in your app or swap the API call. Send to the test inbox first to check that everything looks right.',
    ],
  ],
  sources: [{ label: 'Resend pricing', href: 'https://resend.com/pricing' }],
};
