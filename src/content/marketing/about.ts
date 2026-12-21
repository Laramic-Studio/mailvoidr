import { FREE_SENDS_PER_MONTH } from '@/content/marketing/home';

/*
 * The About page: who Mailvoidr is for, why it exists and what we care about.
 * Plain words about email in general, not one feature. Check every claim against the code.
 */

export const ABOUT_HERO = {
  title: 'Email for anyone with something to say.',
  subtitle: 'Mailvoidr is one place to write, test, send and keep track of every email, whether you write code or not.',
  primaryCta: 'Start sending free',
  secondaryCta: 'See what it does',
  note: `${FREE_SENDS_PER_MONTH} emails free every month. No card required.`,
} as const;

/** Why we exist: a headline, three examples, then what we do about it. Words in `highlight` turn green. */
export const ABOUT_STATEMENT = {
  lead: 'Every email is a small promise.',
  examples: ['A receipt that says you were paid.', 'A code that lets someone back in.', 'A note that says thank you.'],
  close: 'We built Mailvoidr so each one is tested before it goes, sent in your own name, and easy to find afterwards.',
  highlight: ['tested', 'name', 'find'],
} as const;

/**
 * The founder's letter, not shown for now (see FounderLetter.tsx). TODO(founder): name, role and city are placeholders until the founder sends them.
 * Add `photo` (a path under /public) to replace the initials.
 */
export const ABOUT_FOUNDER = {
  name: 'Your Name',
  role: 'Founder',
  city: 'Lagos',
  photo: null as string | null,
  letter: [
    'I started Mailvoidr because sending email meant juggling four tools: one to send, one to test, settings I copied and hoped were right, and a report somewhere else.',
    'When someone said they never got an email, none of them could tell me what happened.',
    'So I’m building one place to send, test and follow every email, priced in Naira so the exchange rate isn’t your problem. It’s early, and I’m building it in the open. If something is missing or broken, write to me. I read every message.',
  ],
};

/** Why it exists: one question four tools couldn't answer, answered from one place. */
export const ABOUT_STORY = {
  title: 'Why we built it.',
  body: 'Sending email used to mean four tools that never spoke to each other. When someone said an email never came, none of them could say what happened.',
  question: 'Did my email arrive?',
  before: [
    { name: 'The sending service', answer: 'Sent. After that, no idea.' },
    { name: 'The test inbox', answer: 'I only see test emails.' },
    { name: 'Domain settings', answer: 'Copied in once. Never checked.' },
    { name: 'Your own inbox', answer: 'Looked fine here. Maybe spam for them?' },
  ],
  answerLabel: 'In Mailvoidr',
  answer: 'Yes. In their inbox at 09:41.',
  /** One example email. Opens need a paid plan, which `paid` marks. */
  steps: [
    { label: 'Tested', note: 'Spam score 0.4, looks safe' },
    { label: 'Sent', note: 'From your own domain' },
    { label: 'Delivered', note: 'Accepted by their inbox' },
    { label: 'Opened', note: 'At 09:52', paid: true },
  ],
  footnote: 'An example email.',
} as const;

export type ValueIcon = 'words' | 'test' | 'trail' | 'naira';

export const ABOUT_VALUES: { title: string; subtitle: string; items: { icon: ValueIcon; title: string; body: string }[] } = {
  title: 'What we care about.',
  subtitle: 'Four things we check every change against.',
  items: [
    {
      icon: 'words',
      title: 'Plain words',
      body: 'Every button and page says what it does, so you can use it whether you write code or not.',
    },
    {
      icon: 'test',
      title: 'Try it before it’s real',
      body: 'Send a test first. Test emails are caught in a test inbox and never reach a real person.',
    },
    {
      icon: 'trail',
      title: 'You can see what happened',
      body: 'Every email keeps its own history: sent, delivered, bounced. No guessing when someone says they never got it.',
    },
    {
      icon: 'naira',
      title: 'Fair prices where you are',
      body: 'Pay in Naira with your local card, at a price that doesn’t move with the exchange rate. Or pay in dollars.',
    },
  ],
};

export const ABOUT_CTA = {
  title: 'Send your first email today.',
} as const;
