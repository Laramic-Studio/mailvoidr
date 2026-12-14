export const PRICING_HERO = {
  eyebrow: 'Pricing',
  title: 'Pay for what you send.',
  titleMuted: 'Testing comes with it.',
  subtitle:
    'Every plan includes the sandbox inbox, virtual inboxes and domain verification. Pay in dollars, or in Naira on your local card through Paystack.',
};

export const PRICING_ESTIMATE = {
  eyebrow: 'Estimate your bill',
  title: 'Slide to your monthly volume.',
  body: 'We quote the cheapest plan for that volume. Above a plan’s included emails, each extra 10,000 adds $8, and we move you up a plan when that costs less.',
};

export const PRICING_EXTRAS = {
  topup: {
    title: 'Extra emails',
    price: '$8',
    unit: 'per 10,000 emails',
    lines: [
      'Buy them from Billing on any paid plan.',
      'They last until your current billing period ends.',
      'Sending pauses at your volume until you top up or upgrade.',
    ],
  },
  enterprise: {
    title: 'Sending more than a million a month?',
    body: 'Tell us your volume and we’ll put together a custom price.',
    lines: ['Custom volume pricing.', '2,000 sends a minute.', 'Hands-on onboarding.'],
  },
} as const;

export const BILLING_CHECK = {
  eyebrow: 'Billing',
  title: 'A bill you can check.',
  body: 'Billing in your dashboard shows the same numbers we charge on: emails used against your plan, domains and virtual inboxes. We email you 5, 3 and 1 day before your plan ends, so you can renew in time.',
  note: 'Sample workspace. Figures are illustrative.',
} as const;

export const OVERAGE_PER_10K = 8;
export const ANNUAL_MONTHS_CHARGED = 10;
export const FREE_VOLUME_LIMIT = 3_000;
export const ENTERPRISE_VOLUME_THRESHOLD = 1_000_000;

export const VOLUME_STEPS = [
  3_000,
  10_000,
  30_000,
  50_000,
  75_000,
  100_000,
  250_000,
  300_000,
  500_000,
  750_000,
  1_000_000,
] as const;

/** Default slider step — 50K / Starter anchor. */
export const DEFAULT_VOLUME_STEP_INDEX = 3;

export type PlanSlug = 'free' | 'starter' | 'growth' | 'scale' | 'enterprise';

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
    blurb: 'Students, personal projects, and prototypes.',
    includedEmails: 3_000,
    priceMonthly: 0,
    highlights: ['5 sends a minute', '1 verified domain', '7-day email logs'],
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
    slug: 'starter',
    name: 'Starter',
    blurb: 'Production apps and early-stage startups.',
    includedEmails: 50_000,
    priceMonthly: 20,
    popular: true,
    highlights: ['60 sends a minute', 'Webhooks, templates and analytics', '30-day email logs'],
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
      'Email search',
      '30-day log retention',
      '5 team members',
      'Priority email support',
    ],
  },
  {
    slug: 'growth',
    name: 'Growth',
    blurb: 'Growing SaaS teams and agencies.',
    includedEmails: 250_000,
    priceMonthly: 89,
    highlights: ['300 sends a minute', 'Unlimited sandbox testing', 'Team roles, 90-day logs'],
    features: [
      '250,000 emails / month',
      '300 sends / minute',
      '100 verified domains',
      'Unlimited virtual inboxes',
      'Unlimited sandbox testing',
      'Team workspaces + roles',
      'Deliverability insights',
      '90-day log retention',
      '25 team members',
      'Priority support',
    ],
  },
  {
    slug: 'scale',
    name: 'Scale',
    blurb: 'High-volume production systems.',
    includedEmails: 750_000,
    priceMonthly: 199,
    highlights: ['1,000 sends a minute', 'Unlimited domains and inboxes', 'Audit log, 180-day logs'],
    features: [
      '750,000 emails / month',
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
    blurb: 'Very high volume and custom terms.',
    includedEmails: 1_000_000,
    priceMonthly: null,
    highlights: ['2,000 sends a minute', 'Custom volume pricing', 'Hands-on onboarding'],
    features: [
      '1M+ emails / month',
      '2,000 sends / minute',
      'Custom volume pricing',
      'Everything in Scale',
      'Hands-on onboarding',
    ],
  },
];

const STARTER_ANCHOR = { volume: 50_000, price: 20 };
const GROWTH_ANCHOR = { volume: 250_000, price: 89 };
const SCALE_ANCHOR = { volume: 750_000, price: 199 };

/** Starter band step prices (volume → monthly USD). */
export const STARTER_STEP_PRICES: ReadonlyArray<{ volume: number; price: number }> = [
  { volume: 10_000, price: 10 },
  { volume: 30_000, price: 15 },
  { volume: 50_000, price: 20 },
];

/** Exact-volume package prices that beat formula/overage quotes. */
export const VOLUME_STEP_OVERRIDES: ReadonlyArray<{
  volume: number;
  price: number;
  tier: PlanSlug;
}> = [{ volume: 500_000, price: 150, tier: 'growth' }];

export interface PricingQuote {
  price: number | null;
  tier: PlanSlug;
}

function starterBandPrice(volume: number): number {
  for (const step of STARTER_STEP_PRICES) {
    if (volume <= step.volume) return step.price;
  }
  return STARTER_ANCHOR.price;
}

function overagePrice(base: number, fromVolume: number, volume: number): number {
  return base + Math.ceil((volume - fromVolume) / 10_000) * OVERAGE_PER_10K;
}

/** Pick the cheapest valid plan quote — snaps up when the next tier is cheaper than overage. */
export function resolvePricingQuote(volume: number): PricingQuote {
  if (volume <= FREE_VOLUME_LIMIT) return { price: 0, tier: 'free' };

  const options: PricingQuote[] = [];

  if (volume <= STARTER_ANCHOR.volume) {
    options.push({ tier: 'starter', price: starterBandPrice(volume) });
  } else {
    options.push({
      tier: 'starter',
      price: overagePrice(STARTER_ANCHOR.price, STARTER_ANCHOR.volume, volume),
    });
  }

  if (volume >= STARTER_ANCHOR.volume) {
    if (volume <= GROWTH_ANCHOR.volume) {
      options.push({ tier: 'growth', price: GROWTH_ANCHOR.price });
    } else {
      options.push({
        tier: 'growth',
        price: overagePrice(GROWTH_ANCHOR.price, GROWTH_ANCHOR.volume, volume),
      });
    }
  }

  if (volume >= GROWTH_ANCHOR.volume && volume <= SCALE_ANCHOR.volume) {
    options.push({ tier: 'scale', price: SCALE_ANCHOR.price });
  } else if (volume > SCALE_ANCHOR.volume) {
    options.push({
      tier: 'scale',
      price: overagePrice(SCALE_ANCHOR.price, SCALE_ANCHOR.volume, volume),
    });
  }

  for (const override of VOLUME_STEP_OVERRIDES) {
    if (override.volume === volume) {
      options.push({ tier: override.tier, price: override.price });
    }
  }

  return options.reduce((best, option) =>
    option.price !== null && best.price !== null && option.price < best.price ? option : best,
  );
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

export const PRICING_COMPARE = [
  {
    group: 'Platform',
    rows: [
      ['Production send (API + SMTP)', true, true, true, true, true],
      ['Sandbox inbox + spam/HTML checks', true, true, true, true, true],
      ['Sandbox tests / month', '3K', '3K', 'Unlimited', 'Unlimited', 'Unlimited'],
      ['Virtual inboxes', true, true, true, true, true],
      ['Domain verification', true, true, true, true, true],
      ['Templates + marketplace', false, true, true, true, true],
      ['Webhooks', false, true, true, true, true],
      ['Newsletters + campaigns', true, true, true, true, true],
      ['Newsletter subscribers', '3K', 'Unlimited', 'Unlimited', 'Unlimited', 'Unlimited'],
    ],
  },
  {
    group: 'Sending',
    rows: [
      ['Monthly email volume', '3K', '50K', '250K', '750K', '1M+'],
      ['Send rate limit', '5 / min', '60 / min', '300 / min', '1,000 / min', '2,000 / min'],
      ['Verified domains', '1', '10', '100', 'Unlimited', 'Unlimited'],
      ['Virtual inbox limit', '5', '100', 'Unlimited', 'Unlimited', 'Unlimited'],
    ],
  },
  {
    group: 'Team & ops',
    rows: [
      ['Team members', '1', '5', '25', 'Unlimited', 'Unlimited'],
      ['Roles & permissions', false, false, true, true, true],
      ['Webhook replay', false, true, true, true, true],
      ['Email search', false, true, true, true, true],
      ['Audit log', false, false, false, true, true],
    ],
  },
  {
    group: 'Reliability',
    rows: [
      ['Log retention', '7 days', '30 days', '90 days', '180 days', 'Custom'],
      ['Analytics', false, 'Advanced', 'Advanced', 'Advanced', 'Advanced'],
    ],
  },
] as const;

export const PRICING_FAQ = [
  [
    'Why one pricing page instead of separate send / sandbox tabs?',
    'Mailvoidr bundles production delivery, sandbox testing, and virtual inboxes. Competitors like Mailtrap split those into separate products — we include sandbox and virtual inboxes so you do not pay twice.',
  ],
  [
    'What counts as an email?',
    'Each unique recipient counts as one email. A message to three recipients counts as three. Failed and bounced attempts also count toward your monthly volume.',
  ],
  [
    'Is there a send rate limit?',
    'Yes, every plan has a per-minute limit: 5 on Free, 60 on Starter, 300 on Growth, 1,000 on Scale, and 2,000 on Enterprise. Need more? Contact us.',
  ],
  [
    'How does the volume slider work?',
    'Pick your monthly send volume. 3K is Free. Starter steps are 10K ($10), 30K ($15), and 50K ($20). Package steps like 500K ($150) apply when cheaper. Between steps, each extra 10K adds $8 to the monthly price, and we move you to the next tier when that costs less. You choose your volume when you pay, and sending pauses at that volume until your next period or an upgrade.',
  ],
  [
    'Can I pick a volume between plan anchors?',
    'Yes. The slider quotes an exact monthly price for every step. Above 1M emails a month, contact us for a custom price.',
  ],
  [
    'Is sandbox testing metered separately?',
    'Yes on Free and Starter — each plan includes 3,000 sandbox captures per month (API test sends and SMTP test inbox). Growth and above are unlimited. Production sends still drive the volume slider.',
  ],
  [
    'Can I send newsletters and campaigns?',
    "Yes, on every plan. Build audiences and send campaigns from the dashboard, and campaign sends don't count toward your monthly email volume. Free workspaces can keep up to 3,000 subscribers and always use double opt-in; paid plans have no subscriber limit. Campaign sending ramps up gradually for new workspaces.",
  ],
  [
    'Can I add emails mid-month?',
    'Yes, on paid plans. Extra emails cost $8 per 10,000 and last until your current billing period ends. Buy them from Billing.',
  ],
  [
    'Annual discount?',
    'Pay annually and get two months free on paid plans.',
  ],
  [
    'Do plans renew automatically?',
    'Not yet. A paid plan runs for the month or year you pay for, and we remind you before it ends so you can renew from Billing.',
  ],
] as const;

/**
 * Naira vs dollar billing on the pricing page. Dollar-billed amounts use these
 * illustrative exchange rates (₦ per $1); our own Naira price comes from the API.
 */
export const DOLLAR_BILLED_RATES = [1488, 1512, 1530, 1497, 1546, 1521] as const;

export const NAIRA_COMPARE = {
  eyebrow: 'Paid in Naira',
  title: 'Priced in Naira, so the exchange rate isn’t your problem.',
  body: 'Pay on your Naira card through Paystack. A plan priced in dollars costs a different amount in Naira every month as the rate moves. Ours is set in Naira.',
  oursLabel: 'MailVoidr Starter, billed in Naira',
  note: 'Dollar-billed amounts use illustrative exchange rates and leave out card fees.',
} as const;
