import { code, links, prose, table } from '@/content/docs/builders';
import type { DocsPage } from '@/content/docs/types';

/** Same names as WebhookEventCatalog on the server. Keep the two in step. */
const EMAIL_EVENTS = [
  ['email.queued', 'We accepted your email and it is waiting to go out.'],
  ['email.sent', 'The email left Mailvoidr.'],
  ['email.delivered', "The recipient's mail server accepted it. It can still land in their spam folder."],
  ['email.deferred', "The recipient's server could not take it right now. We try again for about 16 hours, and you get this event after each failed try. Email sent over SMTP is not tried again, so you get `email.failed` instead."],
  ['email.failed', 'It could not be delivered: the server refused it, we ran out of tries, or the address is on your suppression list.'],
  ['email.bounced', "The recipient's server accepted it at first, then sent it back as undeliverable."],
  ['email.opened', 'Someone opened it. Sent on every open, and only if open tracking is on for that email.'],
  ['email.clicked', 'Someone clicked a link. Sent on every click, with the link in `url`, and only if click tracking is on.'],
  ['email.complained', 'The recipient marked it as spam. Stop emailing them.'],
];

const SUBSCRIBER_EVENTS = [
  ['subscriber.pending', 'Someone new was added, but still has to click the link in their confirmation email.'],
  ['subscriber.created', 'Someone new was added without needing to confirm.'],
  ['subscriber.confirmed', 'They can now get your newsletters: they clicked the link, or were added without needing to confirm.'],
  ['subscriber.unsubscribed', 'They unsubscribed.'],
  ['subscriber.complained', 'They marked one of your emails as spam, so we stopped sending to them.'],
];

const CAMPAIGN_EVENTS = [
  ['campaign.scheduled', 'You picked a time for it to go out.'],
  ['campaign.in_review', 'Our team is checking it before it goes out. This can happen with large sends.'],
  ['campaign.sending', 'It started going out.'],
  ['campaign.sent', 'It finished going out.'],
  ['campaign.paused', 'It was paused by hand. You can resume it.'],
  ['campaign.auto_paused', 'We paused it to protect your sending, usually because too many emails bounced or were marked as spam. `auto_pause_message` says why.'],
  ['campaign.cancelled', 'It was cancelled, or did not pass our review.'],
  ['campaign.unsubscribed', 'Someone unsubscribed from this campaign. `subscriber.unsubscribed` is sent too, and tells you who.'],
];

export const WEBHOOKS_PAGE: DocsPage = {
  title: 'Webhooks',
  description: 'Signed POST callbacks for send and engagement events.',
  sections: [
    prose('intro', 'Register an endpoint', [
      'Dashboard → Webhooks → Add endpoint. Tick the events you want, or choose every event.',
      'The URL must start with https:// and be reachable from the public internet. Redirects are not followed, so use the final address.',
      'Mailvoidr signs each delivery with HMAC-SHA256. Failed deliveries can be replayed from the UI.',
    ]),
    table('headers', 'Delivery headers', ['Header', 'Description'], [
      ['Mailvoidr-Signature', 't={unix_ts},v1={hex_hmac} — verify before processing'],
      ['Mailvoidr-Event', 'Event type, e.g. email.delivered'],
      ['Mailvoidr-Delivery-Id', 'Unique delivery ID for idempotency'],
      ['Content-Type', '`application/json`'],
    ]),
    table('email-events', 'Email events', ['Event', 'Meaning'], EMAIL_EVENTS,
      'What happens to each email you send. An email with several recipients can send one event per person.'),
    table('subscriber-events', 'Subscriber events', ['Event', 'Meaning'], SUBSCRIBER_EVENTS,
      'Changes to the people on your lists. Importing people who do not need to confirm sends no events. `data` holds `subscriber_id`, `email`, `status` and `workspace_id`.'),
    table('campaign-events', 'Campaign events', ['Event', 'Meaning'], CAMPAIGN_EVENTS,
      'Progress of a newsletter campaign. `data` holds `campaign_id`, `audience_id`, `status` and `workspace_id`, plus the reason if we paused it.'),
    code('verify', 'Verify signatures', 'javascript', `import crypto from 'node:crypto';

function verifyWebhook(rawBody, signatureHeader, secret, toleranceSec = 300) {
  const parts = Object.fromEntries(
    signatureHeader.split(',').map((p) => p.trim().split('=')),
  );
  const timestamp = Number(parts.t);
  const signature = parts.v1;

  if (!timestamp || !signature) return false;
  if (Math.abs(Date.now() / 1000 - timestamp) > toleranceSec) return false;

  const expected = crypto
    .createHmac('sha256', secret)
    .update(\`\${timestamp}.\${rawBody}\`)
    .digest('hex');

  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}`,
      'Use the raw request body (not re-serialized JSON). The signed payload is {timestamp}.{body}.',
    ),
    code('payload', 'Example payload', 'json', JSON.stringify({
      id: 'evt_k3x9pa7mq2wd',
      type: 'email.delivered',
      created: '2026-06-25T12:00:00+00:00',
      data: {
        email_send_id: '01jyk3v8q2m4n6p8r0s2t4v6x8',
        message_id: '<...@mail.yourdomain.com>',
        recipient: 'riya@example.com',
        from: 'hello@mail.yourdomain.com',
        subject: 'Your receipt',
        status: 'delivered',
        workspace_id: '01jyk3tz5c7d9f1g3h5j7k9m1n',
      },
    }, null, 2)),
    links('next', 'Next steps', [
      { href: '/docs/send-first-email', label: 'Send mail that triggers events' },
      { href: '/docs/errors', label: 'Handle failed deliveries' },
    ]),
  ],
};
