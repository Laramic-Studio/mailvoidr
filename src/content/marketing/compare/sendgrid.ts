import { nairaRow, ourPrice, OURS, STRENGTHS } from './shared';
import type { Comparison } from './types';

export const SENDGRID: Comparison = {
  slug: 'sendgrid',
  name: 'SendGrid',
  summary: 'A free plan that stays free, and newsletters at no extra cost.',
  hero: 'Send 50,000 app emails and your newsletters for $15 a month. On SendGrid that takes two plans, from $34.95 together.',
  seo: {
    title: 'Mailvoidr vs SendGrid: a SendGrid alternative with a free plan',
    description:
      'A free plan with no end date, paid plans from $3 a month, and newsletters and testing included. See how Mailvoidr compares with SendGrid.',
  },
  rows: [
    { label: 'Free plan', ours: OURS.free, theirs: '100 emails a day, for 60 days' },
    { label: 'First paid plan', ours: OURS.firstPaid, theirs: 'From $19.95 a month' },
    { label: '50,000 app emails', ours: ourPrice(50_000), theirs: 'From $19.95 a month' },
    // Essentials ($19.95) plus Marketing Campaigns Basic ($15), both "starting at".
    { label: 'App emails and newsletters together', ours: `${ourPrice(50_000)}, one plan`, theirs: 'From $34.95 a month, two plans' },
    { label: 'Free newsletter subscribers', ours: '3,000, with no end date', theirs: '100, for 60 days' },
    { label: 'Sign-up forms', ours: 'No limit, on every plan', theirs: '5 on the $15 marketing plan, 15 on the $60 one' },
    { label: 'Testing', ours: OURS.testing, theirs: '60 email testing credits a month, from the $89.95 plan' },
    { label: 'Email history', ours: OURS.history, theirs: '3 days on Essentials, 7 on Pro. More costs extra' },
    { label: 'Webhooks', ours: 'No limit, from Lite at $3 a month', theirs: '2 on Essentials, 5 on Pro' },
    { label: 'People on your team', ours: '5 on Starter, $15 a month', theirs: 'You and 1 more on Essentials, from $19.95' },
    nairaRow('Prices listed in US dollars'),
  ],
  strengths: [STRENGTHS.oneBill, STRENGTHS.testInbox, STRENGTHS.history, STRENGTHS.subscribers, STRENGTHS.throwaway, STRENGTHS.naira],
  faq: [
    [
      'Does SendGrid still have a free plan?',
      'SendGrid lists a free trial: 100 emails a day for 60 days. After that you need a paid plan, which starts at $19.95 a month. The Mailvoidr free plan has no end date.',
    ],
    [
      'Is Mailvoidr cheaper than SendGrid?',
      `For 50,000 app emails a month, Mailvoidr is ${ourPrice(50_000)} and SendGrid starts at $19.95. Add newsletters and SendGrid needs a second plan from $15, so at least $34.95 in all. With Mailvoidr it is still ${ourPrice(50_000)}.`,
    ],
    [
      'How do I move from SendGrid?',
      'Verify your domain in Mailvoidr, then change the SMTP settings in your app or swap the API call. Send to the test inbox first to check that everything looks right.',
    ],
  ],
  sources: [
    { label: 'SendGrid Email API pricing', href: 'https://www.twilio.com/en-us/products/email-api/pricing' },
    { label: 'SendGrid Marketing Campaigns pricing', href: 'https://www.twilio.com/en-us/products/marketing-campaigns/pricing' },
  ],
};
