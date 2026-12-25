import type { LucideIcon } from 'lucide-react';
import {
  Code2,
  FlaskConical,
  Globe,
  Inbox,
  KeyRound,
  Package,
  Server,
  Terminal,
  Webhook,
} from 'lucide-react';
import { buildDocsCodeSamples } from '@/content/docs/samples';

export const DOCS_LANDING = {
  title: 'Build with Mailvoidr.',
  subtitle:
    'Send from the REST API or SMTP relay, capture test mail in a sandbox inbox, and trace every delivery with logs and webhooks.',
  quickstartLabel: 'Send in 30 seconds',
  quickstartNote: 'Create an API key in the dashboard, then send this from any terminal or HTTP client.',
};

/** cURL example for the landing install card. */
export const DOCS_QUICKSTART_CURL = buildDocsCodeSamples().send_curl;

export interface DocsLandingTile {
  icon: LucideIcon;
  title: string;
  desc: string;
  to: string;
}

export const DOCS_LANDING_TILES: DocsLandingTile[] = [
  { icon: Terminal, title: 'Quickstart', desc: 'Send your first email in 5 minutes.', to: '/docs/quickstart' },
  { icon: Code2, title: 'API reference', desc: 'Endpoints and how to authenticate.', to: '/docs/api-reference' },
  { icon: Package, title: 'SDKs', desc: 'Node.js, Python, PHP, Laravel, Go, Ruby, Rust and Spring Boot.', to: '/docs/sdks' },
  { icon: Server, title: 'SMTP guide', desc: 'Send from any app that already speaks SMTP.', to: '/docs/smtp' },
  { icon: Webhook, title: 'Webhooks', desc: 'Signed updates when an email is sent, opened or bounces.', to: '/docs/webhooks' },
  { icon: KeyRound, title: 'Authentication', desc: 'API keys, scopes, rotation.', to: '/docs/authentication' },
  { icon: Globe, title: 'Domains', desc: 'SPF, DKIM, DMARC.', to: '/docs/verify-domain' },
  { icon: FlaskConical, title: 'Testing', desc: 'Sandbox, render previews, spam checks.', to: '/docs/testing-overview' },
  { icon: Inbox, title: 'Temporary inboxes', desc: 'Throwaway inboxes for tests.', to: '/docs/temporary-inboxes' },
];
