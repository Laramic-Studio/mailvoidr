/** The two kinds of people the homepage speaks to. Every line here is true on the free plan. */
export const HOME_PATHS = {
  title: 'Two ways to send. One workspace.',
  subtitle: 'Start with the one you need today. The other is there whenever you want it.',
  newsletter: {
    title: 'I want to send newsletters',
    body: 'Collect sign-ups, write your email and choose who gets it. No code needed.',
    points: ['Sign-up forms for your site, or a page you can share', 'Try two subject lines and send the better one', 'An unsubscribe link in every email', 'Up to 3,000 subscribers free'],
    cta: 'Start a newsletter',
  },
  app: {
    title: "I'm building an app",
    body: 'Send receipts, invites and password resets from your own code.',
    points: ['One API call, or the SMTP settings you already use', 'A test inbox that never reaches real people', 'A record of what happened to every email', '3,000 emails a month free'],
    cta: 'Read the docs',
  },
} as const;
