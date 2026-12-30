import { groupedMethods, NOTES, type SdkGuide } from './build';

export const PHP: SdkGuide = {
  slug: 'sdk-php',
  name: 'PHP',
  packageName: 'mailvoidr/php',
  language: 'php',
  description: 'Send email from any PHP app, test it in the sandbox, and manage audiences and campaigns.',
  intro: [
    'Works with PHP 8.1 and newer. It only needs the curl extension.',
    'Using Laravel? Install `mailvoidr/laravel` instead, which plugs into Laravel Mail.',
  ],
  install: { code: 'composer require mailvoidr/php' },
  whileUnavailable: {
    title: 'Not on Packagist yet',
    body: 'The Packagist package is on its way. Until then, install it from GitHub with the steps below.',
    code: `composer config repositories.mailvoidr vcs https://github.com/mailvoidr/php
composer require mailvoidr/php:dev-main`,
  },
  send: {
    note: NOTES.send,
    code: `use Mailvoidr\\Client;

$mailvoidr = new Client(); // reads MAILVOIDR_API_KEY

$email = $mailvoidr->emails->send([
    'from' => 'Acme <hello@yourdomain.com>',
    'to' => 'riya@example.com', // or a list, up to 50 people
    'subject' => 'Welcome to Acme',
    'html' => '<h1>Hey Riya</h1>',
    'track_opens' => true,
]);

echo $email['id'], ' ', $email['status']; // "queued"`,
  },
  attachments: {
    note: NOTES.attachments,
    code: `$mailvoidr->emails->send([
    'from' => 'hello@yourdomain.com',
    'to' => 'riya@example.com',
    'subject' => 'Your invoice',
    'html' => '<img src="cid:logo"><p>Your invoice is attached.</p>',
    'attachments' => [
        ['filename' => 'invoice.pdf', 'content' => base64_encode(file_get_contents('invoice.pdf'))],
        ['filename' => 'logo.png', 'content' => base64_encode(file_get_contents('logo.png')), 'content_id' => 'logo'],
    ],
]);`,
  },
  template: {
    note: NOTES.template,
    code: `$mailvoidr->emails->send([
    'from' => 'hello@yourdomain.com',
    'to' => 'riya@example.com',
    'template_id' => 'YOUR_TEMPLATE_ID',
    'variables' => ['name' => 'Riya'],
]);`,
  },
  status: {
    note: NOTES.status,
    code: `$status = $mailvoidr->emails->get($email['id']);

echo $status['status'];
foreach ($status['recipients'] as $person) {
    echo $person['address'], ' ', $person['status'];
}`,
  },
  idempotency: {
    note: NOTES.idempotency,
    code: `$mailvoidr->emails->send($message, idempotencyKey: "welcome-{$user->id}");`,
  },
  batch: {
    note: NOTES.batch,
    code: `$batch = $mailvoidr->emails->sendBatch([
    ['from' => 'hello@yourdomain.com', 'to' => 'riya@example.com', 'subject' => 'Your receipt, Riya', 'text' => 'Thanks!'],
    ['from' => 'hello@yourdomain.com', 'to' => 'sam@example.com', 'subject' => 'Your receipt, Sam', 'text' => 'Thanks!'],
], idempotencyKey: 'receipts-march-1');

foreach ($batch['results'] as $result) {
    echo $result['index'], ' ', $result['success'] ? $result['id'] : $result['error'], PHP_EOL;
}`,
  },
  sandbox: {
    note: NOTES.sandbox,
    code: `$mailvoidr = new Client('mailvoidr_test_...');

$page = $mailvoidr->sandbox->messages->list(['search' => 'Welcome', 'unread' => true]);
$message = $mailvoidr->sandbox->messages->get($page['data'][0]['id']);
$source = $mailvoidr->sandbox->messages->raw($page['data'][0]['id']);

echo $message['subject'], $message['html_body'];

// Next page
$mailvoidr->sandbox->messages->list(['cursor' => $page['meta']['next_cursor']]);

// Start clean before a test run
$mailvoidr->sandbox->messages->clear();`,
  },
  newsletter: {
    note: NOTES.newsletter,
    code: `$audience = $mailvoidr->audiences->create(['name' => 'Newsletter']);

$mailvoidr->audiences->addSubscriber($audience['id'], [
    'email' => 'riya@example.com',
    'first_name' => 'Riya',
    'tags' => ['beta'],
]);

$mailvoidr->campaigns->create([
    'name' => 'March update',
    'audience_id' => $audience['id'],
    'from' => 'news@yourdomain.com',
    'subject' => 'What we shipped in March',
    'html' => '<p>...</p>',
]);`,
  },
  errors: {
    note: 'A failed request throws a `MailvoidrException`. `status` is 0 when there was no answer at all.',
    code: `use Mailvoidr\\MailvoidrException;

try {
    $mailvoidr->emails->send($message);
} catch (MailvoidrException $e) {
    echo $e->status;       // 401, 402 (plan limit), 403, 422, 429 ...
    echo $e->getMessage(); // what went wrong, in plain words
    print_r($e->errors);   // ['from' => ['The from field must be a valid email address.']]
}`,
  },
  options: {
    note: NOTES.retries,
    code: `$mailvoidr = new Client(
    'mailvoidr_live_...',
    timeout: 10,   // seconds, default 30
    maxRetries: 3, // default 2
);`,
  },
  methods: groupedMethods((group, method) => `${group.replace('.', '->')}->${method}()`),
  repo: 'https://github.com/mailvoidr/php',
};
