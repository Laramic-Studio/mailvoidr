export type FeatureIcon =
  | 'send'
  | 'flask-conical'
  | 'inbox'
  | 'shield-check'
  | 'line-chart'
  | 'webhook'
  | 'key-round'
  | 'server'
  | 'layout-template'
  | 'list-checks'
  | 'users'
  | 'scan-eye';

export interface MarketingFeature {
  icon: FeatureIcon;
  title: string;
  desc: string;
  docHref: string;
  /** Not on the Free plan (see PlanSeeder). Shown as a "Paid plans" tag. */
  paid?: boolean;
}

export const FEATURES_HERO = {
  eyebrow: 'Features',
  title: 'Everything in one',
  titleMuted: 'email workspace.',
  subtitle:
    'Send production mail, capture test traffic, verify domains and follow every delivery, without gluing together a relay, an inbox tool and a webhook debugger.',
};

export const FEATURES_LIST: MarketingFeature[] = [
  {
    icon: 'send',
    title: 'Send',
    desc: 'Queue mail from the dashboard or `POST /api/v1/mail/send`. Suppression checks and an async relay are built in.',
    docHref: '/docs/send-first-email',
  },
  {
    icon: 'flask-conical',
    title: 'Sandbox inbox',
    desc: 'Capture mail on SMTP :587, inspect HTML, and run spam and render checks before you enable live sending.',
    docHref: '/docs/testing-overview',
  },
  {
    icon: 'inbox',
    title: 'Virtual inboxes',
    desc: 'Create disposable addresses with TTL and optional forwarding — ideal for QA flows and integration tests.',
    docHref: '/docs/temporary-inboxes',
  },
  {
    icon: 'shield-check',
    title: 'Domain verification',
    desc: 'Add a sending domain, copy DNS records for SPF and DKIM, and verify from the dashboard.',
    docHref: '/docs/verify-domain',
  },
  {
    icon: 'line-chart',
    title: 'Analytics',
    desc: 'Volume, delivery, opens and clicks for each workspace, in the dashboard.',
    docHref: '/docs/api-reference',
    paid: true,
  },
  {
    icon: 'webhook',
    title: 'Webhooks',
    desc: 'Subscribe to lifecycle events — queued, sent, delivered, deferred, bounced, failed, complained, opened, clicked — with signed payloads and replay.',
    docHref: '/docs/webhooks',
    paid: true,
  },
  {
    icon: 'key-round',
    title: 'API keys',
    desc: 'Issue scoped keys for send, logs, domains, and templates. Revoke instantly when a credential leaks.',
    docHref: '/docs/authentication',
  },
  {
    icon: 'server',
    title: 'Live SMTP',
    desc: 'Connect your app over SMTP on port 2525 with workspace credentials — same deliverability path as the HTTP API.',
    docHref: '/docs/smtp',
  },
  {
    icon: 'layout-template',
    title: 'Templates',
    desc: 'Versioned HTML templates with variables, a workspace library, and a free marketplace to copy starter designs.',
    docHref: '/docs/templates',
    paid: true,
  },
  {
    icon: 'list-checks',
    title: 'Email logs',
    desc: 'Filter outbound sends, open a full lifecycle timeline, inspect payloads, and retry failed messages.',
    docHref: '/docs/api-reference',
  },
  {
    icon: 'users',
    title: 'Teams',
    desc: 'Invite developers with role-based access — owner, admin, developer, billing manager, viewer — inside shared workspaces.',
    docHref: '/docs/authentication',
  },
  {
    icon: 'scan-eye',
    title: 'Open & click tracking',
    desc: 'Optional pixel and link wrapping on HTML sends. Events flow to analytics and webhook subscribers.',
    docHref: '/docs/send-first-email',
    paid: true,
  },
];

export const FEATURES_PILLARS = [
  {
    kicker: 'Deliverability',
    title: 'Verified sending, parsed bounces',
    body:
      'Verify domains before you send, sign with DKIM, route bounces back through VERP addresses, and suppress hard-bounced recipients automatically.',
    stats: [
      ['SPF · DKIM', 'DNS guided setup'],
      ['VERP', 'bounce routing'],
    ] as const,
  },
  {
    kicker: 'Observability',
    title: 'Logs, analytics, and webhooks',
    body:
      'Every send gets a lifecycle timeline. Dashboard analytics summarize volume and engagement. Webhooks push the same events to your app with HMAC signatures.',
    stats: [
      ['9 email events', 'lifecycle + engagement'],
      ['Replay', 'failed deliveries'],
    ] as const,
  },
  {
    kicker: 'Developer workflow',
    title: 'Test locally, ship confidently',
    body:
      'Point staging at a sandbox inbox or virtual address, iterate on templates, then flip on live sending with the same domain and credentials.',
    stats: [
      ['REST + SMTP', 'two send paths'],
      [':587', 'sandbox capture'],
    ] as const,
  },
] as const;

export interface FeatureChapter {
  id: string;
  kicker: string;
  title: string;
  body: string;
  /** Titles from FEATURES_LIST covered by this chapter. */
  features: string[];
}

export const FEATURES_CHAPTERS: FeatureChapter[] = [
  {
    id: 'send',
    kicker: 'Send',
    title: 'Two ways in. One pipeline.',
    body: 'Call the REST API or point any SMTP client at port 2525. Both land in the same queue, the same suppression checks and the same logs.',
    features: ['Send', 'Live SMTP', 'API keys'],
  },
  {
    id: 'test',
    kicker: 'Test',
    title: 'Catch it before a customer does.',
    body: 'Staging talks to a sandbox inbox on port 587. Nothing leaves. Every message gets a spam score and an HTML support check, and disposable addresses expire on their own.',
    features: ['Sandbox inbox', 'Virtual inboxes'],
  },
  {
    id: 'verify',
    kicker: 'Verify',
    title: 'Mail that proves where it came from.',
    body: 'Add your domain, copy the SPF and DKIM records, verify from the dashboard. Bounces route back through VERP and hard-bounced recipients are suppressed automatically.',
    features: ['Domain verification'],
  },
  {
    id: 'observe',
    kicker: 'Observe',
    title: 'See every message, end to end.',
    body: 'Each send gets a lifecycle timeline. Webhooks push the same events to your app with HMAC signatures, and failed deliveries can be replayed.',
    features: ['Email logs', 'Webhooks', 'Analytics', 'Open & click tracking'],
  },
  {
    id: 'team',
    kicker: 'Collaborate',
    title: 'Built for the whole team.',
    body: 'Shared workspaces with role-based access, scoped keys and a versioned template library everyone builds from.',
    features: ['Teams', 'Templates'],
  },
];

export const FEATURES_CTA = {
  title: 'See it in your workspace.',
  note: '3,000 emails free every month. No card required.',
};
