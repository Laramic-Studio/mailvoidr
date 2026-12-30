import { SUPPORT_EMAIL } from '@/content/marketing/contact';

/*
 * The Careers page. There are no listed roles: people who want to join write to us.
 * Don't add perks, pay, locations or roles here until they are real.
 */

export const CAREERS_HERO = {
  title: 'Help build Mailvoidr',
  subtitle:
    "There are no open roles listed right now, but we'd still like to hear from you. If you want to work on email that people rely on every day, tell us what you're good at.",
  primaryCta: 'Reach out',
  secondaryCta: 'About Mailvoidr',
} as const;

export type CareersAreaIcon = 'code' | 'pen' | 'book' | 'megaphone';

export const CAREERS_AREAS = {
  title: 'Where you could help.',
  subtitle: 'These are the parts of Mailvoidr that need hands. If your skill isn’t here, write anyway.',
  items: [
    { icon: 'code', title: 'Engineering', body: 'The servers, the sending API, the dashboard and the tools that keep email moving.' },
    { icon: 'pen', title: 'Design', body: 'How Mailvoidr looks and feels, from the first visit to the thousandth email sent, so it makes sense without a manual.' },
    { icon: 'book', title: 'Writing', body: 'Guides, blog posts and the words on every page and button.' },
    { icon: 'megaphone', title: 'Marketing', body: 'Getting Mailvoidr in front of the people who need it, through campaigns, social posts, partnerships and the stories we tell.' },
  ] as { icon: CareersAreaIcon; title: string; body: string }[],
};

export const CAREERS_FORM = {
  title: 'Reach out.',
  subtitle: 'A person reads every message and replies by email.',
  areas: ['Engineering', 'Design', 'Writing', 'Marketing', 'Something else'],
  messagePlaceholder: 'Tell us a little about yourself, what you’d like to work on, and something you’ve made that you’re proud of.',
  tips: {
    title: 'What helps',
    items: [
      ['Something you’ve made', 'A link to code, a design, a piece of writing, or anything else you built.'],
      ['What you’d work on', 'The part of Mailvoidr you’d like to improve, and why.'],
      ['How you like to work', 'Full time, part time, or a single project.'],
    ],
  },
  email: { label: 'Or email us', value: SUPPORT_EMAIL, subject: 'Joining Mailvoidr' },
} as const;
