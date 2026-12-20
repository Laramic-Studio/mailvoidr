import { Ban, CloudOff, RefreshCw, UserRoundX, type LucideIcon } from "lucide-react";

export type Tone = "ok" | "amber" | "red";
export type Step = { when: string; text: string; tone?: Tone };
export type FailureCase = {
  id: string;
  title: string;
  /** How the email shows in the log list. */
  subject: string;
  to: string;
  status: string;
  statusTone: "success" | "warn" | "error";
  outcome: string;
  tone: Tone;
  icon: LucideIcon;
  steps: Step[];
  summary: string;
};

/** Each case matches the product: the send check, the retry schedule, the bounce handler and webhook replay. */
export const CASES: FailureCase[] = [
  {
    id: "busy",
    subject: "Your receipt for December",
    to: "ada@example.com",
    status: "Delivered",
    statusTone: "success",
    title: "The other mail server is busy",
    outcome: "Delivered on the next try",
    tone: "amber",
    icon: RefreshCw,
    steps: [
      { when: "09:41:02", text: "Your email is sent" },
      { when: "09:41:03", text: "Their server says to try again later", tone: "amber" },
      { when: "09:42:03", text: "We try again" },
      { when: "09:42:04", text: "Delivered", tone: "ok" },
    ],
    summary: "We keep the email and try again a minute later, then wait longer between tries, for about 16 hours.",
  },
  {
    id: "unknown",
    subject: "Welcome to the newsletter",
    to: "old.address@example.com",
    status: "Bounced",
    statusTone: "error",
    title: "The address doesn't exist",
    outcome: "Remembered for next time",
    tone: "red",
    icon: UserRoundX,
    steps: [
      { when: "09:41:02", text: "Your email is sent" },
      { when: "09:41:03", text: "Their server says there is no such person", tone: "red" },
      { when: "09:41:03", text: "The address goes on your blocked list" },
      { when: "Next time", text: "Stopped before it leaves", tone: "ok" },
    ],
    summary: "Writing to dead addresses makes inboxes trust you less, so we stop the next one before it can do harm.",
  },
  {
    id: "blocked",
    subject: "Your order has shipped",
    to: "ada@example.com and 3 more",
    status: "Not sent",
    statusTone: "warn",
    title: "Your app writes to a blocked address",
    outcome: "Stopped before sending",
    tone: "red",
    icon: Ban,
    steps: [
      { when: "09:41:02", text: "Your app asks to send to 4 people" },
      { when: "09:41:02", text: "One of them bounced before", tone: "red" },
      { when: "09:41:02", text: "Nothing is sent, and your app is told which one", tone: "ok" },
    ],
    summary: "The whole request stops and names the address, so nobody is left with half a send.",
  },
  {
    id: "offline",
    subject: "Reset your password",
    to: "grace@example.com",
    status: "Delivered",
    statusTone: "success",
    title: "Your app was offline",
    outcome: "Nothing is lost",
    tone: "amber",
    icon: CloudOff,
    steps: [
      { when: "09:41:04", text: "Delivered" },
      { when: "09:41:05", text: "We tell your app, but it doesn't answer", tone: "amber" },
      { when: "09:41:05", text: "The update is kept, with the reason" },
      { when: "Later", text: "You send it again from the dashboard", tone: "ok" },
    ],
    summary: "Every update to your app is recorded. Once it is back, resend the ones it missed.",
  },
];

export const DOT: Record<Tone, string> = { ok: "bg-primary", amber: "bg-amber-500", red: "bg-rose-500" };
export const TEXT: Record<Tone, string> = { ok: "text-emerald-700 dark:text-primary", amber: "text-amber-700 dark:text-amber-400", red: "text-rose-700 dark:text-rose-400" };
