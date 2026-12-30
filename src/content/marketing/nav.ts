export const MARKETING_NAV = [
  { to: '/features', label: 'Features' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/docs', label: 'Docs' },
  { to: '/blog', label: 'Blog' },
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
  { to: '/blog', label: 'Blog' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/about', label: 'About' },
] as const;

export type ProductMenuIcon = 'newsletter' | 'send' | 'test' | 'verify' | 'observe' | 'team' | 'agent';

export const PRODUCT_MENU: ReadonlyArray<{
  icon: ProductMenuIcon;
  title: string;
  desc: string;
  to: string;
}> = [
  { icon: 'send', title: 'App emails', desc: 'Receipts and resets, by API or SMTP.', to: '/features#send' },
  { icon: 'test', title: 'Test inbox', desc: 'See an email before anyone else does.', to: '/features#test' },
  { icon: 'verify', title: 'Your domain', desc: 'Send from your own name, not ours.', to: '/features#domain' },
  { icon: 'observe', title: 'Email logs', desc: 'Follow every email to the inbox.', to: '/features#logs' },
  { icon: 'newsletter', title: 'Newsletters', desc: 'Write to your subscribers. No code needed.', to: '/features#newsletters' },
  { icon: 'team', title: 'Teams', desc: 'Choose who can see and change what.', to: '/features#team' },
  { icon: 'agent', title: 'AI assistants', desc: 'Ask Claude or ChatGPT about your emails.', to: '/docs/ai-agents' },
];

/** The footer's link columns. */
export const FOOTER_LINKS: ReadonlyArray<{ title: string; links: ReadonlyArray<{ to: string; label: string }> }> = [
  { title: 'Product', links: PRODUCT_MENU.map(({ to, title }) => ({ to, label: title })) },
  {
    title: 'Learn',
    links: [
      { to: '/docs', label: 'Docs' },
      { to: '/docs/api-reference', label: 'API reference' },
      { to: '/blog', label: 'Blog' },
      { to: '/changelog', label: "What's new" },
      { to: '/compare', label: 'Compare' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About' },
      { to: '/pricing', label: 'Pricing' },
      { to: '/careers', label: 'Careers' },
      { to: '/privacy', label: 'Privacy' },
      { to: '/terms', label: 'Terms' },
    ],
  },
];

/** The phone menu's links. */
export const MARKETING_MOBILE_NAV = [
  { to: '/features', label: 'Features' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/docs', label: 'Docs' },
  { to: '/blog', label: 'Blog' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Talk to us' },
] as const;
