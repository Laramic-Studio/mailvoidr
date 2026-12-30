/**
 * Public changelog. Newest first.
 * Write for everyone, not only developers: say what changed for the person
 * using Mailvoidr, in plain words. Only list what people can use today, and
 * never mention internal tools, servers or how the system works.
 */

export type ChangeKind = 'new' | 'improved';

export type ChangelogEntry = {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  kind: ChangeKind;
  title: string;
  /** One sentence: what this means for you. */
  summary: string;
  /** A few short points, at most four. */
  highlights?: ReadonlyArray<string>;
  /** Problems we fixed, if worth telling. */
  fixes?: ReadonlyArray<string>;
};

export const CHANGELOG_HERO = {
  title: "What's new",
  subtitle: 'New features and improvements to Mailvoidr, newest first.',
} as const;

export const CHANGE_KIND_LABEL: Record<ChangeKind, string> = {
  new: 'New',
  improved: 'Improved',
};

export const CHANGELOG: ReadonlyArray<ChangelogEntry> = [
  {
    date: '2026-12-30',
    kind: 'new',
    title: 'Attach files however you send',
    summary: 'Invoices, tickets and pictures now go out with your emails when your app sends through our API, not only over SMTP.',
    highlights: [
      'Add up to 10 MB of files to an email.',
      'Show your logo or a picture inside the email.',
      'Works with all our ready-made packages. Update yours to the latest version.',
    ],
    fixes: ['Emails sent from Laravel no longer go out without their attachments.'],
  },
  {
    date: '2026-12-27',
    kind: 'new',
    title: 'Send up to 100 different emails at once',
    summary: 'Your app can now send a whole group of receipts, reminders or alerts in one go, and each person gets their own email.',
    highlights: [
      'If one email has a problem, the others still go out.',
      'See which emails were accepted and why any were refused.',
      'New ready-made packages for Node.js, Python, PHP, Go, Ruby and Rust, and an updated one for Laravel.',
      'How many you can send at once depends on your plan.',
    ],
  },
  {
    date: '2026-12-21',
    kind: 'new',
    title: 'Guides on our blog',
    summary: 'Step-by-step guides to help you send your first email, set up your domain and grow your list.',
  },
  {
    date: '2026-12-20',
    kind: 'improved',
    title: 'Easier reports and campaigns',
    summary: 'See your results for any period and keep your campaigns tidy.',
    highlights: [
      'Pick any date range in your reports.',
      'Schedule campaigns with a simple date and time picker.',
      'Delete campaigns you never sent.',
      'Each workspace now keeps its own plan and settings.',
    ],
    fixes: ['Team members with view-only access can no longer make changes.'],
  },
  {
    date: '2026-12-18',
    kind: 'new',
    title: 'Plus plan and automatic renewal',
    summary: 'Save a card once and your plan renews on its own.',
    highlights: [
      'A new Plus plan for growing teams.',
      'When you upgrade, you only pay for the time left in your billing period.',
      'When you downgrade, the change waits until your period ends.',
    ],
  },
  {
    date: '2026-12-16',
    kind: 'new',
    title: 'Ask Claude or ChatGPT about your emails',
    summary: 'Connect your AI assistant to check how your emails are doing, find a message or draft a campaign.',
    highlights: ['Choose which account notifications you get.'],
  },
  {
    date: '2026-12-14',
    kind: 'improved',
    title: 'A fresh new look',
    summary: 'A new website, sign-in and setup, and more ways to manage your plan.',
    highlights: ['Buy extra emails whenever you need more.', 'See more detail in your reports.'],
  },
  {
    date: '2026-10-08',
    kind: 'new',
    title: 'Newsletters',
    summary: 'Write to your subscribers without any code.',
    highlights: [
      'Build lists of subscribers.',
      'Add a signup form to your website.',
      'Bring your contacts in from a spreadsheet.',
      'See who opened and clicked each campaign.',
    ],
  },
  {
    date: '2026-09-28',
    kind: 'improved',
    title: 'Attachments and more reliable delivery',
    summary: 'Your emails do more, and reach people more often.',
    highlights: [
      'Attach files to your emails.',
      'Choose where replies go.',
      'Emails that fail to send are tried again for you.',
      'See whether each person received your email.',
    ],
  },
  {
    date: '2026-09-20',
    kind: 'improved',
    title: 'Reset your password with a code',
    summary: 'Forgot your password? We email you a code so you can set a new one.',
  },
  {
    date: '2026-07-19',
    kind: 'new',
    title: 'Email templates',
    summary: 'Save your email designs and reuse them, so every email looks the same.',
  },
  {
    date: '2026-07-08',
    kind: 'new',
    title: 'Test before you go live',
    summary: 'Try your emails in test mode first. They are never sent to real people until you switch to live.',
    highlights: ['Workspaces keep each project separate.', 'Paid plans when you need to send more.'],
  },
  {
    date: '2026-06-25',
    kind: 'new',
    title: 'The new Mailvoidr dashboard',
    summary: 'Everything you need to send email and see what happened, in one place.',
    highlights: [
      'Send from your own domain, like you@yourcompany.com.',
      'See every email you sent and whether it was opened or clicked.',
      'Invite your team.',
      'Sign in with Google or GitHub.',
    ],
  },
  {
    date: '2026-06-23',
    kind: 'new',
    title: 'Send to real inboxes',
    summary: 'Mailvoidr now delivers your emails to real people, not only to your test inbox.',
  },
  {
    date: '2026-01-16',
    kind: 'new',
    title: 'Virtual email addresses',
    summary: 'Get extra email addresses for receiving test emails, without using your own.',
  },
  {
    date: '2025-12-06',
    kind: 'new',
    title: 'Mailvoidr launches',
    summary: 'A private inbox that catches your test emails, so you can check them before anyone else sees them.',
  },
];
