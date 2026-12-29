import { nairaRow, ourPrice, OURS, STRENGTHS } from './shared';
import type { Comparison } from './types';

export const MAILTRAP: Comparison = {
  slug: 'mailtrap',
  name: 'Mailtrap',
  summary: '3,000 free test emails a month instead of 50.',
  hero: 'Get 3,000 free test emails a month instead of 50. Sending and newsletters come in the same plan, not two more.',
  seo: {
    title: 'Mailvoidr vs Mailtrap: a Mailtrap alternative in one plan',
    description:
      '3,000 free test emails a month, with sending and newsletters in the same plan from $3. See how Mailvoidr compares with Mailtrap.',
  },
  rows: [
    { label: 'Free test emails', ours: '3,000 a month', theirs: '50 a month' },
    { label: 'More test emails', ours: 'No limit from Growth, $59 a month', theirs: '500 for $17 a month, 5,000 for $42' },
    { label: 'Daily limit on Free', ours: 'None', theirs: '150 emails a day' },
    { label: '10,000 app emails', ours: ourPrice(10_000), theirs: '$15 a month' },
    { label: '50,000 app emails', ours: ourPrice(50_000), theirs: '$20 a month' },
    { label: '250,000 app emails', ours: ourPrice(250_000), theirs: '$200 a month' },
    { label: '10,000 extra emails', ours: OURS.extra, theirs: '$10 on Basic' },
    { label: 'Newsletters', ours: OURS.newsletters, theirs: 'A separate plan. 500 contacts free, then $15 a month for 10,000' },
    { label: 'Email history', ours: OURS.history, theirs: '3 days on Free, 5 on Basic, 15 on Business' },
    nairaRow('Billed in US dollars or euros'),
  ],
  strengths: [
    {
      title: 'Test as much as you need',
      body: 'Run your whole test suite against the test inbox. You get 3,000 test emails a month on Free, each with a spam check.',
    },
    STRENGTHS.oneBill,
    STRENGTHS.history,
    STRENGTHS.naira,
  ],
  faq: [
    [
      'Can I use Mailvoidr only for testing?',
      'Yes. Point your test setup at the test inbox and nothing reaches a real person. Every email is checked for spam, and 3,000 a month are free.',
    ],
    [
      'Do test emails use up my sending?',
      'No. Test emails and app emails are counted separately, and both come with the same plan.',
    ],
    [
      'How do I move from Mailtrap?',
      'Swap the SMTP settings in your test setup for the ones in your Mailvoidr test inbox. When you are ready to send for real, verify your domain and use your live settings.',
    ],
  ],
  sources: [{ label: 'Mailtrap pricing', href: 'https://mailtrap.io/pricing/' }],
};
