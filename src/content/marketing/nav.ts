export const MARKETING_NAV = [
  { to: '/features', label: 'Features' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/docs', label: 'Docs' },
  { to: '/about', label: 'About' },
  { to: '/status', label: 'Status' },
] as const;

export const MARKETING_SOCIAL = {
  github: 'https://github.com/mailvoidr',
  x: 'https://x.com/mailvoidr',
} as const;

/** Header links, right-aligned beside the buttons. "Product" opens PRODUCT_MENU. */
export const MARKETING_HEADER_NAV = [
  { to: '/docs', label: 'Docs' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
] as const;

export type ProductMenuIcon = 'send' | 'test' | 'verify' | 'observe' | 'team' | 'agent';

export const PRODUCT_MENU: ReadonlyArray<{
  icon: ProductMenuIcon;
  title: string;
  desc: string;
  to?: string;
  soon?: boolean;
}> = [
  { icon: 'send', title: 'Send', desc: 'One REST call per email, from any stack.', to: '/features#chapter-send' },
  { icon: 'test', title: 'Sandbox', desc: 'Catch test mail and check its spam score.', to: '/features#chapter-test' },
  { icon: 'verify', title: 'Domains', desc: 'SPF and DKIM set up for your domain.', to: '/features#chapter-verify' },
  { icon: 'observe', title: 'Logs and webhooks', desc: 'Follow every email to the inbox.', to: '/features#chapter-observe' },
  { icon: 'team', title: 'Teams', desc: 'Roles and access for everyone on the project.', to: '/features#chapter-team' },
  { icon: 'agent', title: 'MCP for AI assistants', desc: 'Send and check mail from Claude or Cursor.', to: '/docs/ai-agents' },
];
