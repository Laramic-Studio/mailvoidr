export type StatusComponentId = 'api' | 'dashboard' | 'sandbox-smtp' | 'live-smtp' | 'webhooks';

export interface StatusComponent {
  id: StatusComponentId;
  name: string;
  desc: string;
  /** When true, the SPA probes this component on load. */
  monitored: boolean;
}

export const STATUS_HERO = {
  subtitle:
    'This page checks the REST API from your browser when it loads. Other services are not monitored here yet.',
};

export const STATUS_COMPONENTS: StatusComponent[] = [
  {
    id: 'api',
    name: 'REST API',
    desc: 'GET /api/v1/health — auth, sends, domains, webhooks',
    monitored: true,
  },
  {
    id: 'dashboard',
    name: 'Dashboard',
    desc: 'Signed-in app — compose, logs, analytics, settings',
    monitored: false,
  },
  {
    id: 'sandbox-smtp',
    name: 'Sandbox SMTP',
    desc: 'Captures test mail before live sending',
    monitored: false,
  },
  {
    id: 'live-smtp',
    name: 'Live SMTP',
    desc: 'Outbound relay with live SMTP credentials',
    monitored: false,
  },
  {
    id: 'webhooks',
    name: 'Webhook delivery',
    desc: 'Signed POST callbacks for send and engagement events',
    monitored: false,
  },
];

export const STATUS_INCIDENTS = {
  title: 'Past incidents',
  empty: 'No incidents posted. When something breaks, we post updates here.',
};

export const STATUS_FOOTNOTE =
  'Services marked "Not monitored" have no automatic check on this page. If one has a problem, we post it under Past incidents.';
