export type StatusComponentId = 'api' | 'dashboard' | 'newsletters' | 'sandbox-smtp' | 'live-smtp' | 'webhooks';

export interface StatusComponent {
  id: StatusComponentId;
  name: string;
  desc: string;
  /** When true, the SPA probes this component on load. */
  monitored: boolean;
}

export const STATUS_HERO = {
  up: 'Mailvoidr is working',
  down: "We can't reach Mailvoidr",
  checking: 'Checking…',
  subtitle:
    'Your browser checks our API when this page opens. The other parts below have no automatic check yet. If one of them has a problem, we post it here.',
};

export const STATUS_COMPONENTS: StatusComponent[] = [
  { id: 'api', name: 'API', desc: 'Sign-in, sending from your app, domains and app updates', monitored: true },
  { id: 'dashboard', name: 'Dashboard', desc: 'Writing emails, history, reports and settings', monitored: false },
  { id: 'newsletters', name: 'Newsletters', desc: 'Sending newsletters and collecting sign-ups', monitored: false },
  { id: 'sandbox-smtp', name: 'Test inbox', desc: 'Catching test emails before they reach anyone', monitored: false },
  { id: 'live-smtp', name: 'Sending over SMTP', desc: 'Emails your app sends with SMTP settings', monitored: false },
  { id: 'webhooks', name: 'Updates for your app', desc: 'Telling your app when an email is delivered or opened', monitored: false },
];

export const STATUS_INCIDENTS = {
  title: 'Past problems',
  empty: "Nothing posted. When something goes wrong, we'll post updates here.",
};
