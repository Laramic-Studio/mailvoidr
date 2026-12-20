export type Turn = { ask: string; steps: string[]; answer: string };

/** An example conversation. Each step is something the real MailVoidr connection can do. */
export const TURNS: Turn[] = [
  {
    ask: "Why didn't Ada get her password reset?",
    steps: ["Looked through your email logs"],
    answer: "It bounced at 09:41 because her mailbox was full. Nothing is wrong on your side. Ask her to clear some space, then send it again.",
  },
  {
    ask: "Write the December update for the beta list.",
    steps: ["Found your beta list", "Saved a draft newsletter"],
    answer: "It's saved as a draft for 312 subscribers. Read it in your dashboard and send it when you're ready.",
  },
];
