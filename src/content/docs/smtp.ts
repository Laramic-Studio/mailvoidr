import { code, links, prose, table } from '@/content/docs/builders';
import type { DocsPage } from '@/content/docs/types';

export const SMTP_PAGE: DocsPage = {
  title: 'SMTP',
  description: 'Send email from any app that has SMTP settings, such as WordPress or Laravel. You fill in four settings and your app does the rest.',
  sections: [
    prose('intro', 'When to use SMTP', [
      'SMTP is the standard way for apps to send email. Use it when your app or plugin already asks for a host, port, username and password.',
      'Writing your own code? The API or an SDK does more: it can use your saved templates, and it tries again when a delivery is delayed.',
    ]),
    prose('credentials', 'Get your settings', [
      '1. Open Dashboard → SMTP and pick Test or Live at the top.',
      '2. If it is off, turn it on. Only workspace owners and admins can turn on Live.',
      '3. Copy the host, port, username and password into your app.',
      'Everyone in a workspace shares the same live username and password, and only owners and admins can see the password.',
    ]),
    table('modes', 'Test or live', ['Setting', 'Test', 'Live'], [
      ['What happens', 'We catch the email in your sandbox inbox. Nobody receives it.', 'The email goes to real people.'],
      ['Host', '`app.mailvoidr.com`', '`app.mailvoidr.com`'],
      ['Port', '`587`', '`2525`'],
      ['Username starts with', '`mailvoidr_test_`', '`mailvoidr_live_`'],
      ['Encryption', 'STARTTLS', 'STARTTLS'],
      ['From address', 'Any address', 'An address on your verified domain'],
    ], 'Start with Test. When the emails look right, switch your app to the Live settings. The port and username must come from the same column.'),
    prose('encryption', 'Turn on encryption', [
      'Mailvoidr only lets you sign in over an encrypted connection. If your app asks which kind, choose STARTTLS. Some apps just call it TLS.',
      'Do not choose SSL. It works differently and will not connect.',
    ]),
    code('laravel', 'Laravel', 'dotenv', `MAIL_MAILER=smtp
MAIL_HOST=app.mailvoidr.com
MAIL_PORT=2525
MAIL_USERNAME=YOUR_SMTP_USERNAME
MAIL_PASSWORD=YOUR_SMTP_PASSWORD
MAIL_FROM_ADDRESS=hello@yourdomain.com`,
      'Put this in your `.env` file. Laravel turns on encryption by itself.'),
    code('node', 'Node.js', 'javascript', `import nodemailer from 'nodemailer';

const mailer = nodemailer.createTransport({
  host: 'app.mailvoidr.com',
  port: 2525,
  secure: false,    // false means "not SSL"
  requireTLS: true, // always use STARTTLS
  auth: {
    user: process.env.SMTP_USERNAME,
    pass: process.env.SMTP_PASSWORD,
  },
});

await mailer.sendMail({
  from: 'Acme <hello@yourdomain.com>',
  to: 'riya@example.com',
  subject: 'Welcome to Acme',
  html: '<h1>Hey Riya</h1>',
});`, 'Uses the `nodemailer` package.'),
    code('python', 'Python', 'python', `import os
import smtplib
from email.message import EmailMessage

message = EmailMessage()
message["From"] = "Acme <hello@yourdomain.com>"
message["To"] = "riya@example.com"
message["Subject"] = "Welcome to Acme"
message.set_content("Hey Riya")

with smtplib.SMTP("app.mailvoidr.com", 2525) as smtp:
    smtp.starttls()  # turn on encryption before signing in
    smtp.login(os.environ["SMTP_USERNAME"], os.environ["SMTP_PASSWORD"])
    smtp.send_message(message)`, 'Nothing to install. This comes with Python.'),
    prose('after', 'After you send', [
      'Live emails show up in Dashboard → Email logs, count toward your plan, and send webhook events like any other email.',
      'You can attach files. One email can be up to 50 MB with its attachments, but many inboxes refuse anything over about 25 MB.',
      'Opens and clicks are tracked for HTML emails if your plan includes tracking.',
      'We do not try again when a delivery fails. Your app gets the error straight away and can send it again.',
    ]),
    table('errors', 'Fix common errors', ['Error', 'What to do'], [
      ['Must issue a STARTTLS command first', 'Encryption is off in your app. Choose STARTTLS or TLS.'],
      ['Invalid username or password', 'Copy both again from Dashboard → SMTP. Test settings only work on port 587, and live ones on 2525.'],
      ['Sender domain is not verified', 'Verify the domain in your From address, or add your server to the IP whitelist.'],
      ['From address does not match MAIL FROM', 'Your app uses two different sender addresses. Set both to the same one.'],
      ['Recipient suppressed', 'This person unsubscribed, marked you as spam, or their address does not work. We will not email them.'],
      ['Monthly email plan limit reached', 'Upgrade your plan, or wait until your limit resets.'],
      ['Send rate limit reached', 'You are sending too fast. Wait a minute, then try again.'],
    ], 'These appear in your app, or in its log.'),
    links('next', 'Next steps', [
      { href: '/docs/verify-domain', label: 'Verify your sending domain' },
      { href: '/docs/testing-overview', label: 'Test with the sandbox inbox' },
      { href: '/docs/sdks', label: 'Send with an SDK instead' },
      { href: '/docs/webhooks', label: 'Get told when an email is delivered' },
    ]),
  ],
};
