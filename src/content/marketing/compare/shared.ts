import { OVERAGE_PER_10K, priceForVolume, PRICING_TIERS } from '../pricing';
import type { CompareRow, Strength } from './types';

/** When every fact about the other companies was last read from their own pages. */
export const COMPARE_CHECKED_ON = 'December 30, 2026';

/** Our price for a number of app emails a month, from the same quote the Pricing page uses. */
export const ourPrice = (volume: number) => `$${priceForVolume(volume)} a month`;

const lite = PRICING_TIERS.find((tier) => tier.slug === 'lite')!;

/** Our side of the rows that appear on more than one comparison. */
export const OURS = {
  free: '3,000 emails a month, no daily limit',
  firstPaid: `$${lite.priceMonthly} a month for ${lite.includedEmails.toLocaleString('en-US')} emails`,
  extra: `$${OVERAGE_PER_10K}`,
  newsletters: 'On every plan. 3,000 subscribers on Free, no limit on paid plans',
  testing: 'Test inbox on every plan, with 3,000 test emails a month',
  history: '7 days on Free, 14 on Lite, 30 on Starter',
} as const;

export const nairaRow = (theirs: string): CompareRow => ({ label: 'Pay in Naira', ours: true, theirs });

/** What we are good at, in words any comparison can use. */
export const STRENGTHS = {
  oneBill: {
    title: 'One plan for everything',
    body: "App emails, newsletters and testing come together. Newsletters and test emails don't use up your app emails.",
  },
  testInbox: {
    title: 'A test inbox built in',
    body: 'Catch test emails before a real person gets them, and see the spam check for each one. It is on the Free plan too.',
  },
  noDailyLimit: {
    title: 'Send when you need to',
    body: 'There is no daily limit on app emails, even on Free. A busy Monday will not leave you stuck until Tuesday.',
  },
  naira: {
    title: 'Pay in Naira or dollars',
    body: "Use your local card. The Naira price is set, so your bill doesn't move with the exchange rate.",
  },
  subscribers: {
    title: 'Room for every subscriber',
    body: 'Start with 3,000 subscribers for free. On any paid plan, from $3 a month, there is no limit.',
  },
  throwaway: {
    title: 'Throwaway inboxes for testing',
    body: 'Make an address that receives real email and deletes itself later. Handy for checking your own sign-ups. Free includes 5.',
  },
  subjectLines: {
    title: 'Find the better subject line',
    body: 'Send two versions to part of your list. The one more people click goes to everyone else. Every plan has it.',
  },
  history: {
    title: 'See what happened to an email',
    body: 'Follow each app email step by step, for 14 days on the $3 plan and 30 days on the $15 one.',
  },
} satisfies Record<string, Strength>;
