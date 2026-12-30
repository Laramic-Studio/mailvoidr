import { code, links, prose, table } from '@/content/docs/builders';
import type { DocsPage } from '@/content/docs/types';
import { mailSendUrl } from '@/content/marketing/home';

const BATCH_URL = `${mailSendUrl()}/batch`;

export const BATCHING_PAGE: DocsPage = {
  title: 'Batch sending',
  description: 'Send up to 100 different emails in one request.',
  sections: [
    prose('intro', 'When to use it', [
      'Use a batch when many people each need their own email at once, like receipts, reminders or alerts. Every email has its own recipient, subject and content, and nobody sees who else got one.',
      'Sending the same newsletter to a whole list? Use a campaign instead. It handles unsubscribes for you.',
    ]),
    code('send', 'Send a batch', 'bash', `curl ${BATCH_URL} \\
  -X POST \\
  -H "Authorization: Bearer $MAILVOIDR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: receipts-march-1" \\
  -d '{
    "emails": [
      {
        "from": "Acme <hello@yourdomain.com>",
        "to": "riya@example.com",
        "subject": "Your receipt, Riya",
        "html": "<p>Thanks for your order.</p>"
      },
      {
        "from": "Acme <hello@yourdomain.com>",
        "to": "sam@example.com",
        "template_id": "YOUR_TEMPLATE_ID",
        "variables": { "name": "Sam" }
      }
    ]
  }'`, 'Put your emails in `emails`. Each one takes the same fields as a single send, including templates (not on the Free plan).'),
    code('response', 'Read the results', 'json', JSON.stringify({
      success: false,
      accepted: 1,
      rejected: 1,
      results: [
        { index: 0, success: true, id: '01jyk3v8q2m4n6p8r0s2t4v6x8', message_id: '<...@mailvoidr.com>', status: 'queued' },
        {
          index: 1,
          success: false,
          status_code: 422,
          error: 'Recipient suppressed: sam@example.com',
          errors: { to: ['Recipient suppressed: sam@example.com'] },
        },
      ],
      email_usage: { used: 1204, limit: 10000, remaining: 8796 },
    }, null, 2), 'You get one result per email, in the order you sent them. If one is refused, the others still go out, so check `rejected` every time.'),
    table('status', 'What the status code means', ['Status', 'Meaning', 'What to do'], [
      ['202', 'At least one email was accepted', 'Look through `results` for any that were refused'],
      ['402', 'Every email was refused because your plan has no emails left, or has no templates', 'Upgrade, or wait until your email limit resets'],
      ['422', 'The list is not valid, or every email was refused', 'Read `error` or `results`, fix them, and send again'],
      ['429', 'The batch would go over your per-minute limit', 'Nothing was sent. Wait for the seconds in `Retry-After`, then try again'],
    ]),
    prose('limits', 'Limits', [
      'A batch holds up to 100 emails. If your plan sends fewer than 100 emails a minute, that lower number is your limit.',
      'Emails in a batch can have attachments, up to 10 MB in total for the whole batch.',
      'Each email in a batch counts toward your per-minute limit, the same as sending it alone. Each recipient counts toward your monthly plan.',
    ]),
    prose('retry', 'Retry safely', [
      'Add an `Idempotency-Key` header with your own unique ID for the batch. If the connection drops, send the same batch again with the same key within 24 hours. Emails that already went out are not sent again, and any that were left are sent then.',
      'To resend only the emails that were refused, put them in a new batch with a new key.',
    ]),
    prose('test', 'Try it first', [
      'Use a test key (`mailvoidr_test_…`) and every email in the batch lands in your sandbox inbox. Nobody receives them.',
      'Test keys do not fill in templates yet, so use `html` or `text` when you test.',
    ]),
    links('next', 'Next steps', [
      { href: '/docs/sdks', label: 'Send a batch with an SDK' },
      { href: '/docs/send-first-email', label: 'All the fields an email can have' },
      { href: '/docs/webhooks', label: 'Get told when each email is delivered' },
      { href: '/docs/errors', label: 'Errors and rate limits' },
    ]),
  ],
};
