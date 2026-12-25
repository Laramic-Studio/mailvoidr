import type { SandboxInbox, SmtpCredential } from "@/types";

/** SMTP settings, whether they come from the sandbox or from live sending. */
export interface SmtpSettings {
  live: boolean;
  host: string;
  port: number;
  otherPorts: number[];
  username: string;
  /** Empty when the reader may not see it. */
  password: string;
}

export const testSettings = (inbox: SandboxInbox): SmtpSettings => ({
  live: false,
  host: inbox.smtp_host,
  port: inbox.smtp_port,
  otherPorts: [],
  username: inbox.username,
  password: inbox.password,
});

export const liveSettings = (credential: SmtpCredential): SmtpSettings => ({
  live: true,
  host: credential.host,
  port: credential.port,
  otherPorts: credential.alt_ports ?? [],
  username: credential.username,
  password: credential.password ?? "",
});

/** The settings as environment variables, real password included. */
export function envFile({ live, host, port, username, password }: SmtpSettings): string {
  return live
    ? `MAIL_MAILER=smtp\nMAIL_HOST=${host}\nMAIL_PORT=${port}\nMAIL_USERNAME=${username}\nMAIL_PASSWORD=${password}`
    : `SMTP_HOST=${host}\nSMTP_PORT=${port}\nSMTP_USER=${username}\nSMTP_PASS=${password}\nSMTP_ENCRYPTION=starttls`;
}

export type SnippetLanguage = "node" | "laravel" | "python";

export const SNIPPETS: Record<SnippetLanguage, { label: string; language: string; filename: string }> = {
  node: { label: "Node.js", language: "javascript", filename: "mailer.js" },
  laravel: { label: "Laravel", language: "dotenv", filename: ".env" },
  python: { label: "Python", language: "python", filename: "send_mail.py" },
};

/** Code that sends one email. Every example turns on STARTTLS: the server refuses to sign anyone in without it. The password is left for the reader to fill in, so it is safe on screen. */
export function appSnippet(lang: SnippetLanguage, { live, host, port, username: user }: SmtpSettings): string {
  const from = live ? "noreply@your-domain.com" : "test@your-app.dev";
  const subject = live ? "Welcome" : "Sandbox test";

  if (lang === "laravel") {
    return `MAIL_MAILER=smtp
MAIL_HOST=${host}
MAIL_PORT=${port}
MAIL_USERNAME=${user}
MAIL_PASSWORD=your-smtp-password
MAIL_FROM_ADDRESS=${from}`;
  }

  if (lang === "python") {
    return `import os
import smtplib
from email.message import EmailMessage

msg = EmailMessage()
msg["From"] = "${from}"
msg["To"] = "recipient@example.com"
msg["Subject"] = "${subject}"
msg.set_content("Hello from Mailvoidr")

with smtplib.SMTP("${host}", ${port}) as smtp:
    smtp.starttls()
    smtp.login("${user}", os.environ["MV_SMTP_PASS"])
    smtp.send_message(msg)`;
  }

  return `import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "${host}",
  port: ${port},
  secure: false,
  requireTLS: true,
  auth: {
    user: "${user}",
    pass: process.env.MV_SMTP_PASS,
  },
});

await transporter.sendMail({
  from: "${from}",
  to: "recipient@example.com",
  subject: "${subject}",
  html: "<h1>Hello from Mailvoidr</h1>",
});`;
}
