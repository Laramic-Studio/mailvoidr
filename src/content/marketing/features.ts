import { FREE_SENDS_PER_MONTH } from './home';

/*
 * The Features page: everything Mailvoidr does, in plain words, grouped by who it is for.
 * Plan notes follow content/marketing/pricing.ts. A feature with no plan is on Free.
 */

export type FeatureIconName =
  | 'list'
  | 'form'
  | 'pen'
  | 'clock'
  | 'split'
  | 'chart'
  | 'door'
  | 'send'
  | 'flask'
  | 'inbox'
  | 'history'
  | 'bell'
  | 'pointer'
  | 'key'
  | 'globe'
  | 'layout'
  | 'users'
  | 'sparkles'
  | 'scroll';

export interface Feature {
  /** Set when other pages link straight to this row (`/features#test`). */
  id?: string;
  icon: FeatureIconName;
  title: string;
  body: string;
  /** The cheapest plan that has it, when Free does not. */
  plan?: string;
}

export interface FeatureGroup {
  id: string;
  title: string;
  subtitle: string;
  /** One line under the list, about limits on Free. */
  note: string;
  features: Feature[];
}

export const FEATURES_HERO = {
  title: 'Everything you can do with Mailvoidr',
  subtitle:
    "Send from the dashboard without writing code, or from your app with an API. It all lives in one workspace, with a record of every email.",
  primaryCta: 'Start sending free',
  secondaryCta: 'See pricing',
  note: `${FREE_SENDS_PER_MONTH} emails free every month. No card required.`,
} as const;

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    id: 'app-emails',
    title: 'App emails',
    subtitle: 'Receipts, invites and password resets, sent from your own code.',
    note: 'Email history is kept for 7 days on Free and longer on paid plans.',
    features: [
      { id: 'send', icon: 'send', title: 'Send with an API or SMTP', body: 'One API call, or the SMTP settings your app already uses. Both go through the same checks and show up in the same history.' },
      { id: 'test', icon: 'flask', title: 'Test inbox', body: 'Point your test setup here. Emails are caught and checked for spam, and no real person gets them.' },
      { icon: 'inbox', title: 'Throwaway inboxes', body: 'Addresses that receive real email and delete themselves later. Handy for testing your own sign-ups.' },
      { id: 'logs', icon: 'history', title: 'Email history', body: 'Every email your app sends, step by step: sent, delivered or bounced. Resend failed ones from the same page.' },
      { icon: 'bell', title: 'Updates for your app', body: 'We tell your app the moment an email is delivered, opened or bounced.', plan: 'Lite and up' },
      { icon: 'pointer', title: 'Open and click tracking', body: 'Find out who opened an email and which links they clicked.', plan: 'Lite and up' },
      { icon: 'key', title: 'API keys', body: 'Make a separate key for each app, and switch one off at once if it leaks.' },
    ],
  },
  {
    id: 'newsletters',
    title: 'Newsletters',
    subtitle: 'Collect subscribers, write to them and see how each email did. All from the dashboard.',
    note: "Free for up to 3,000 subscribers. Newsletters don't use up your monthly emails.",
    features: [
      { icon: 'list', title: 'Subscriber lists', body: 'Keep your subscribers in lists. Add people one by one, import a file, or let them sign up.' },
      { icon: 'form', title: 'Sign-up forms', body: 'Put a form on your site or share its link. New people confirm their address before they join.' },
      { icon: 'pen', title: 'Write and send', body: 'Write your email in the dashboard and choose which list gets it. No code needed.' },
      { icon: 'clock', title: 'Send it later', body: 'Pick a day and time, and it goes out on its own.' },
      { icon: 'split', title: 'Test two subject lines', body: 'Send two versions to a small part of your list first. The one more people click goes to everyone else, or you pick the winner yourself.' },
      { icon: 'chart', title: 'See how it did', body: 'How many people opened, clicked and unsubscribed, for every newsletter you send.' },
      { icon: 'door', title: 'Unsubscribe built in', body: 'Every newsletter has an unsubscribe link, and people who use it come off your list straight away.' },
    ],
  },
  {
    id: 'everyone',
    title: 'For both',
    subtitle: 'The parts every workspace shares, whatever you send.',
    note: 'Every plan, Free included, can send from its own domain.',
    features: [
      { id: 'domain', icon: 'globe', title: 'Your own domain', body: 'Copy three records into your domain settings. Then emails come from your address, and inboxes can tell they are really from you.' },
      { icon: 'chart', title: 'Reports', body: 'Emails sent, delivered, opened and clicked over time, for each domain you send from.', plan: 'Lite and up' },
      { icon: 'layout', title: 'Templates', body: 'Save a design once and reuse it, or start from a free one in the template library.', plan: 'Lite and up' },
      { id: 'team', icon: 'users', title: 'Your team', body: 'Invite people to your workspace. On Growth and up, choose who can see and change what.', plan: 'Lite and up' },
      { icon: 'sparkles', title: 'AI assistants', body: 'Connect Claude, ChatGPT or Cursor and ask about your emails in plain words.' },
      { icon: 'scroll', title: 'Activity history', body: 'A record of who changed what in your workspace, and when.', plan: 'Growth and up' },
    ],
  },
];

export const FEATURES_CTA = {
  title: 'Try it in your own workspace.',
  note: `${FREE_SENDS_PER_MONTH} emails free every month. No card required.`,
} as const;
