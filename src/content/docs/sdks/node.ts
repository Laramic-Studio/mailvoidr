import { groupedMethods, NOTES, type SdkGuide } from './build';

export const NODE: SdkGuide = {
  slug: 'sdk-node',
  name: 'Node.js',
  packageName: '@mailvoidr/node',
  language: 'typescript',
  description: 'Send email from Node.js and TypeScript, test it in the sandbox, and manage audiences and campaigns.',
  intro: [
    'Works with Node.js 18 and newer, Bun, Deno, Cloudflare Workers and other edge runtimes. It has no dependencies, and types are included.',
    'Using NestJS, Next.js or Express? This is the package to use.',
  ],
  install: { code: 'npm install @mailvoidr/node' },
  whileUnavailable: {
    title: 'Not on npm yet',
    body: 'The npm package is on its way. Until then, build it from GitHub with the steps below.',
    code: `git clone https://github.com/mailvoidr/node.git mailvoidr-node
cd mailvoidr-node && npm install && npm run build

# then, inside your own project
npm install ../mailvoidr-node`,
  },
  send: {
    note: NOTES.send,
    code: `import { Mailvoidr } from '@mailvoidr/node';

const mailvoidr = new Mailvoidr(); // reads MAILVOIDR_API_KEY

const email = await mailvoidr.emails.send({
  from: 'Acme <hello@yourdomain.com>',
  to: 'riya@example.com', // or a list, up to 50 people
  subject: 'Welcome to Acme',
  html: '<h1>Hey Riya</h1>',
  track_opens: true,
});

console.log(email.id, email.status); // "queued"`,
  },
  attachments: {
    note: NOTES.attachments,
    code: `import { readFile } from 'node:fs/promises';

await mailvoidr.emails.send({
  from: 'hello@yourdomain.com',
  to: 'riya@example.com',
  subject: 'Your invoice',
  html: '<img src="cid:logo"><p>Your invoice is attached.</p>',
  attachments: [
    { filename: 'invoice.pdf', content: await readFile('invoice.pdf') },
    { filename: 'logo.png', content: await readFile('logo.png'), content_id: 'logo' },
  ],
});`,
  },
  template: {
    note: NOTES.template,
    code: `await mailvoidr.emails.send({
  from: 'hello@yourdomain.com',
  to: 'riya@example.com',
  template_id: 'YOUR_TEMPLATE_ID',
  variables: { name: 'Riya' },
});`,
  },
  status: {
    note: NOTES.status,
    code: `const status = await mailvoidr.emails.get(email.id);

console.log(status.status);
for (const person of status.recipients) {
  console.log(person.address, person.status);
}`,
  },
  idempotency: {
    note: NOTES.idempotency,
    code: `await mailvoidr.emails.send(message, { idempotencyKey: \`welcome-\${user.id}\` });`,
  },
  batch: {
    note: NOTES.batch,
    code: `const batch = await mailvoidr.emails.sendBatch(
  [
    { from: 'hello@yourdomain.com', to: 'riya@example.com', subject: 'Your receipt, Riya', text: 'Thanks!' },
    { from: 'hello@yourdomain.com', to: 'sam@example.com', subject: 'Your receipt, Sam', text: 'Thanks!' },
  ],
  { idempotencyKey: 'receipts-march-1' },
);

for (const result of batch.results) {
  if (result.success) console.log(result.index, result.id);
  else console.log(result.index, result.error);
}`,
  },
  sandbox: {
    note: NOTES.sandbox,
    code: `const mailvoidr = new Mailvoidr('mailvoidr_test_...');

const { data, meta } = await mailvoidr.sandbox.messages.list({ search: 'Welcome', unread: true });
const message = await mailvoidr.sandbox.messages.get(data[0].id);
const source = await mailvoidr.sandbox.messages.raw(data[0].id);

console.log(message.subject, message.html_body);

// Next page
await mailvoidr.sandbox.messages.list({ cursor: meta.next_cursor ?? undefined });

// Start clean before a test run
await mailvoidr.sandbox.messages.clear();`,
  },
  newsletter: {
    note: NOTES.newsletter,
    code: `const audience = await mailvoidr.audiences.create({ name: 'Newsletter' });

await mailvoidr.audiences.addSubscriber(audience.id, {
  email: 'riya@example.com',
  first_name: 'Riya',
  tags: ['beta'],
});

await mailvoidr.campaigns.create({
  name: 'March update',
  audience_id: audience.id,
  from: 'news@yourdomain.com',
  subject: 'What we shipped in March',
  html: '<p>...</p>',
});`,
  },
  errors: {
    note: 'A failed request throws a `MailvoidrError`. `status` is 0 when there was no answer at all.',
    code: `import { MailvoidrError } from '@mailvoidr/node';

try {
  await mailvoidr.emails.send(message);
} catch (err) {
  if (err instanceof MailvoidrError) {
    console.log(err.status);  // 401, 402 (plan limit), 403, 422, 429 ...
    console.log(err.message); // what went wrong, in plain words
    console.log(err.errors);  // { from: ['The from field must be a valid email address.'] }
  }
}`,
  },
  options: {
    note: NOTES.retries,
    code: `const mailvoidr = new Mailvoidr('mailvoidr_live_...', {
  timeout: 10_000, // milliseconds, default 30000
  maxRetries: 3,   // default 2
});`,
  },
  methods: groupedMethods((group, method) => `${group}.${method}()`),
  repo: 'https://github.com/mailvoidr/node',
};
