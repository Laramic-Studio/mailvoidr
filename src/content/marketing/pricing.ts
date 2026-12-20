/** Prices mirror server/database/seeders/PlanSeeder.php, which the server quotes from. */
export const PRICING_HERO = {
  title: 'Start free. Pay as you grow.',
  subtitle:
    "Newsletters come with every plan. For app emails, you pay for how many you send each month. Pay in dollars, or in Naira with your local card.",
  note: '3,000 emails free every month. No card required.',
} as const;

/** The newsletter band under the plans. Every line is true on Free (see the FAQ). */
export const PRICING_NEWSLETTERS = {
  title: 'Newsletters are on every plan',
  points: [
    ['3,000 subscribers free', 'Unlimited on any paid plan.'],
    ["They don't use up your emails", 'Only app emails count toward your monthly number.'],
    ['Every email has an unsubscribe link', 'People who use it come off your list straight away.'],
  ],
} as const;

export const PRICING_ESTIMATE = {
  title: 'How many emails will your app send?',
  body: "Move the slider to your monthly number and we'll show the cheapest plan. Newsletters don't count here.",
};

export const PRICING_EXTRAS = {
  topup: {
    title: 'Need more emails this month?',
    price: '$3',
    unit: 'per 10,000 emails (₦4,000)',
    lines: [
      'Buy them from Billing on any paid plan.',
      'They last until your plan period ends.',
      'Without them, sending pauses when you reach your number.',
    ],
  },
  enterprise: {
    title: 'Sending more than a million a month?',
    body: "Tell us how many you send and we'll put together a price for you.",
    lines: ['A price made for your volume.', '2,000 emails a minute.', 'Help getting set up.'],
  },
} as const;

export const BILLING_CHECK = {
  title: 'A bill you can check.',
  body: 'Billing in your dashboard shows the same numbers we charge on: emails used, domains and throwaway inboxes. We email you 5, 3 and 1 day before your plan ends, so you can renew in time.',
  note: 'Example workspace. The numbers are made up.',
} as const;

export const OVERAGE_PER_10K = 3;
export const ANNUAL_MONTHS_CHARGED = 10;
export const FREE_VOLUME_LIMIT = 3_000;
/** Scale includes 1M, so Enterprise starts past it (the "1M+" step). */
export const ENTERPRISE_VOLUME_THRESHOLD = 1_500_000;

export const VOLUME_STEPS: readonly number[] = [
  3_000, 10_000, 30_000, 50_000, 70_000, 100_000, 250_000, 500_000, 750_000, 1_000_000, 1_500_000,
];

/** Default slider step — 50K / Starter anchor. */
export const DEFAULT_VOLUME_STEP_INDEX = 3;

export type PlanSlug = 'free' | 'lite' | 'starter' | 'plus' | 'growth' | 'scale' | 'enterprise';

export interface PricingTier {
  slug: PlanSlug;
  name: string;
  blurb: string;
  includedEmails: number;
  priceMonthly: number | null;
  popular?: boolean;
  /** Three short lines for the plan card. The full list is in the table. */
  highlights: string[];
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    slug: 'free',
    name: 'Free',
    blurb: 'For trying things out and small projects.',
    includedEmails: 3_000,
    priceMonthly: 0,
    highlights: ['3,000 newsletter subscribers', '1 domain of your own', 'Email history kept 7 days'],
    features: [
      '3,000 emails / month',
      '5 sends / minute',
      '1 verified domain',
      '5 virtual inboxes',
      'Sandbox inbox + spam/HTML checks',
      '3,000 sandbox tests / month',
      'SMTP + REST API',
      '7-day email logs',
    ],
  },
  {
    slug: 'lite',
    name: 'Lite',
    blurb: 'For a small app or newsletter going live.',
    includedEmails: 10_000,
    priceMonthly: 3,
    highlights: ['Unlimited subscribers', 'Updates for your app, and templates', 'Email history kept 14 days'],
    features: [
      '10,000 emails / month',
      '30 sends / minute',
      '3 verified domains',
      '20 virtual inboxes',
      '3,000 sandbox tests / month',
      'Templates + marketplace',
      'Webhooks',
      'Advanced analytics + geo',
      '14-day log retention',
      '2 team members',
    ],
  },
  {
    slug: 'starter',
    name: 'Starter',
    blurb: 'For apps with real customers.',
    includedEmails: 50_000,
    priceMonthly: 15,
    popular: true,
    highlights: ['Search across your dashboard', 'Resend missed app updates', 'Email history kept 30 days'],
    features: [
      '50,000 emails / month',
      '60 sends / minute',
      '10 verified domains',
      '100 virtual inboxes',
      '3,000 sandbox tests / month',
      'Templates + marketplace',
      'Webhooks + replay',
      'Advanced analytics + geo',
      'API usage analytics',
      'Dashboard-wide search',
      '30-day log retention',
      '5 team members',
      'Priority email support',
    ],
  },
  {
    slug: 'plus',
    name: 'Plus',
    blurb: 'For apps that have outgrown Starter.',
    includedEmails: 70_000,
    priceMonthly: 21,
    highlights: ['120 emails a minute', '25 domains of your own', '5 people on your team'],
    features: [
      '70,000 emails / month',
      '120 sends / minute',
      '25 verified domains',
      '100 virtual inboxes',
      '3,000 sandbox tests / month',
      'Templates + marketplace',
      'Webhooks + replay',
      'Advanced analytics + geo',
      'API usage analytics',
      'Dashboard-wide search',
      '30-day log retention',
      '5 team members',
      'Priority email support',
    ],
  },
  {
    slug: 'growth',
    name: 'Growth',
    blurb: 'For growing teams and agencies.',
    includedEmails: 250_000,
    priceMonthly: 59,
    highlights: ['Choose who can change what', 'Unlimited test emails', 'Email history kept 90 days'],
    features: [
      '250,000 emails / month',
      '300 sends / minute',
      '100 verified domains',
      'Unlimited virtual inboxes',
      'Unlimited sandbox testing',
      'Team workspaces + roles',
      'Audit log',
      'Deliverability insights',
      '90-day log retention',
      '25 team members',
      'Priority support',
    ],
  },
  {
    slug: 'scale',
    name: 'Scale',
    blurb: 'For sending at high volume.',
    includedEmails: 1_000_000,
    priceMonthly: 179,
    highlights: ['1,000 emails a minute', 'Unlimited domains and inboxes', 'Email history kept 180 days'],
    features: [
      '1,000,000 emails / month',
      '1,000 sends / minute',
      'Unlimited domains + inboxes',
      'Unlimited sandbox testing',
      'Team workspaces + roles',
      'Audit log',
      '180-day log retention',
      'Unlimited team members',
      'Priority support',
    ],
  },
  {
    slug: 'enterprise',
    name: 'Enterprise',
    blurb: 'For very high volume and custom terms.',
    includedEmails: 1_500_000,
    priceMonthly: null,
    highlights: ['A price made for your volume', '2,000 emails a minute', 'Help getting set up'],
    features: [
      '1M+ emails / month',
      '2,000 sends / minute',
      'Custom volume pricing',
      'Everything in Scale',
      'Hands-on onboarding',
    ],
  },
];

/** Paid tiers in quote order: included volume and monthly USD. */
const QUOTE_TIERS: ReadonlyArray<{ tier: PlanSlug; volume: number; price: number }> = [
  { tier: 'lite', volume: 10_000, price: 3 },
  { tier: 'starter', volume: 50_000, price: 15 },
  { tier: 'plus', volume: 70_000, price: 21 },
  { tier: 'growth', volume: 250_000, price: 59 },
  { tier: 'scale', volume: 1_000_000, price: 179 },
];

export interface PricingQuote {
  price: number | null;
  tier: PlanSlug;
}

/** Mirrors PlanQuoteService::quote — cheapest wins, the bigger tier on a tie. */
export function resolvePricingQuote(volume: number): PricingQuote {
  if (volume <= FREE_VOLUME_LIMIT) return { price: 0, tier: 'free' };
  if (volume > QUOTE_TIERS[QUOTE_TIERS.length - 1].volume) return { price: null, tier: 'enterprise' };
  let best: PricingQuote = { price: Infinity, tier: 'lite' };
  for (const t of QUOTE_TIERS) {
    const price = t.price + Math.max(0, Math.ceil((volume - t.volume) / 10_000)) * OVERAGE_PER_10K;
    if (best.price === null || price <= best.price) best = { price, tier: t.tier };
  }
  return best;
}

export function priceForVolume(volume: number): number | null {
  return resolvePricingQuote(volume).price;
}

export function tierForVolume(volume: number): PlanSlug {
  return resolvePricingQuote(volume).tier;
}

export function formatVolume(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return m % 1 === 0 ? `${m}M` : `${m.toFixed(1)}M`;
  }
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return n.toLocaleString();
}

export function formatVolumeLabel(n: number): string {
  if (n >= ENTERPRISE_VOLUME_THRESHOLD) return '1M+';
  return formatVolume(n);
}

export function displayPrice(monthly: number | null, annual: boolean): string {
  if (monthly === null) return 'Custom';
  if (monthly === 0) return '$0';
  const amount = annual ? monthly * ANNUAL_MONTHS_CHARGED : monthly;
  return `$${amount}`;
}

type CompareGroup = { group: string; rows: ReadonlyArray<readonly [string, ...(string | boolean)[]]> };

export const PRICING_COMPARE: ReadonlyArray<CompareGroup> = [
  {
    group: 'Newsletters',
    rows: [
      ['Newsletters and sign-up forms', true, true, true, true, true, true, true],
      ['Subscribers', '3K', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'],
    ],
  },
  {
    group: 'Sending',
    rows: [
      ['App emails a month', '3K', '10K', '50K', '70K', '250K', '1M', '1M+'],
      ['Emails a minute', '5', '30', '60', '120', '300', '1,000', '2,000'],
      ['Domains of your own', '1', '3', '10', '25', '100', 'Unlimited', 'Unlimited'],
      ['Send with an API or SMTP', true, true, true, true, true, true, true],
    ],
  },
  {
    group: 'Testing',
    rows: [
      ['Test inbox with spam check', true, true, true, true, true, true, true],
      ['Test emails a month', '3K', '3K', '3K', '3K', 'Unlimited', 'Unlimited', 'Unlimited'],
      ['Throwaway inboxes', '5', '20', '100', '100', 'Unlimited', 'Unlimited', 'Unlimited'],
    ],
  },
  {
    group: 'Tools',
    rows: [
      ['Templates and template library', false, true, true, true, true, true, true],
      ['Updates for your app', false, true, true, true, true, true, true],
      ['Resend missed updates', false, false, true, true, true, true, true],
      ['Reports', false, true, true, true, true, true, true],
      ['Search across your dashboard', false, false, true, true, true, true, true],
      ['Email history kept', '7 days', '14 days', '30 days', '30 days', '90 days', '180 days', 'Custom'],
    ],
  },
  {
    group: 'Team',
    rows: [
      ['People on your team', '1', '2', '5', '5', '25', 'Unlimited', 'Unlimited'],
      ['Choose who can change what', false, false, false, false, true, true, true],
      ['Activity history', false, false, false, false, true, true, true],
    ],
  },
];

export const PRICING_FAQ: ReadonlyArray<readonly [string, string]> = [
  [
    'Are newsletters really free?',
    "Yes, on every plan. Free workspaces can have up to 3,000 subscribers, and paid plans have no limit. Newsletters don't count toward your monthly emails. On Free, new subscribers always confirm their address before they join. New workspaces start by sending to a few people at a time, and that grows as you go.",
  ],
  [
    'What counts as an email?',
    'Each person an app email goes to counts as one. An email to three people counts as three. Emails that fail or bounce count too.',
  ],
  [
    'How fast can I send?',
    'Every plan has a limit per minute: 5 on Free, 30 on Lite, 60 on Starter, 120 on Plus, 300 on Growth, 1,000 on Scale and 2,000 on Enterprise. Need more? Talk to us.',
  ],
  [
    'How does the slider work?',
    "Pick how many emails your app sends a month and we show the cheapest plan for it. Between plans, each extra 10,000 adds $3 (₦4,000), and we move you up a plan when that costs less. Above a million a month, talk to us for a custom price.",
  ],
  [
    'Do I pay extra for testing?',
    'No. The test inbox and throwaway inboxes come with every plan. Free, Lite, Starter and Plus include 3,000 test emails a month, and Growth and up have no limit. Test emails never count toward your app emails.',
  ],
  [
    'Can I add emails in the middle of the month?',
    'Yes, on paid plans. Extra emails cost $3 (₦4,000) per 10,000 and last until your plan period ends. Buy them from Billing.',
  ],
  [
    'Is there a discount for paying yearly?',
    'Yes. Pay for a year and you get two months free on any paid plan.',
  ],
  [
    'Do plans renew on their own?',
    "Not yet. A paid plan runs for the month or year you pay for. We remind you before it ends so you can renew from Billing.",
  ],
];

/**
 * Naira vs dollar billing on the pricing page. Dollar-billed amounts use these
 * illustrative exchange rates (₦ per $1); our own Naira price comes from the API.
 */
export const DOLLAR_BILLED_RATES = [1488, 1512, 1530, 1497, 1546, 1521] as const;

export const NAIRA_COMPARE = {
  title: "Pay in Naira, at a price that doesn't move.",
  body: 'Pay with your Naira card through Paystack. A plan priced in dollars costs a different amount in Naira every month as the rate moves. Ours is set in Naira.',
  oursLabel: 'Mailvoidr Starter, paid in Naira',
  note: 'The dollar amounts use example exchange rates and leave out card fees.',
} as const;
