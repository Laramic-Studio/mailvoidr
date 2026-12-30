import { code } from '@/content/docs/builders';
import { NOTES, type SdkGuide } from './build';

export const LARAVEL: SdkGuide = {
  slug: 'sdk-laravel',
  name: 'Laravel',
  packageName: 'mailvoidr/laravel',
  language: 'php',
  description: 'Use Mailvoidr as your Laravel mailer, or call the API directly with the Mailvoidr facade.',
  intro: [
    'Works with Laravel 10.10 and newer, up to Laravel 13, on PHP 8.2 and newer.',
    'Your existing mailables and notifications keep working. You only change the settings.',
  ],
  install: { code: 'composer require mailvoidr/laravel' },
  setup: {
    note: 'Add these to your `.env` file. Use a live key in production and a test key everywhere else.',
    language: 'bash',
    code: `MAIL_MAILER=mailvoidr
MAILVOIDR_API_KEY=mailvoidr_live_your_key_here
MAILVOIDR_FROM_ADDRESS=hello@yourdomain.com
MAILVOIDR_FROM_NAME=Acme`,
  },
  send: {
    note: 'Send mailables and notifications the way you always do. ' + NOTES.send,
    code: `use App\\Mail\\WelcomeMail;
use Illuminate\\Support\\Facades\\Mail;

Mail::to('riya@example.com')->send(new WelcomeMail());`,
  },
  attachments: {
    note: 'Attachments and embedded images in your mailables and notifications work as usual. Files can be up to 10 MB in total per email, or per batch. You need version 0.4.0 or newer: older versions send the email without its files.',
    code: `use Illuminate\\Mail\\Mailables\\Attachment;

// In your mailable
public function attachments(): array
{
    return [Attachment::fromStorage('invoices/march.pdf')];
}

// Or with the facade, as base64
Mailvoidr::send([
    'to' => 'riya@example.com',
    'subject' => 'Your invoice',
    'text' => 'Your invoice is attached.',
    'attachments' => [['filename' => 'invoice.pdf', 'content' => base64_encode($pdf)]],
]);`,
  },
  template: {
    note: NOTES.template + ' The facade calls the API directly, and uses your default sender when you leave out `from`.',
    code: `use Mailvoidr\\Laravel\\Facades\\Mailvoidr;

$response = Mailvoidr::send([
    'to' => ['riya@example.com'],
    'template_id' => 'YOUR_TEMPLATE_ID',
    'variables' => ['name' => 'Riya'],
]);

echo $response->id, ' ', $response->status;`,
  },
  status: {
    note: NOTES.status,
    code: `$send = Mailvoidr::getSend($response->id);

echo $send->status;
foreach ($send->recipients as $person) {
    echo $person['address'], ' ', $person['status'];
}`,
  },
  idempotency: {
    note: NOTES.idempotency,
    code: `Mailvoidr::send($message, idempotencyKey: "welcome-{$user->id}");`,
  },
  batch: {
    note: NOTES.batch + ' In a queued job, set `$timeout` to at least 150 seconds, and keep the queue\'s `retry_after` higher than that.',
    code: `$batch = Mailvoidr::sendBatch([
    ['to' => 'riya@example.com', 'subject' => 'Your receipt, Riya', 'text' => 'Thanks!'],
    ['to' => 'sam@example.com', 'subject' => 'Your receipt, Sam', 'text' => 'Thanks!'],
], idempotencyKey: 'receipts-march-1');

foreach ($batch->results as $result) {
    echo $result->index, ' ', $result->success ? $result->id : $result->error, PHP_EOL;
}`,
  },
  extras: [
    code(
      'phpunit',
      'Use a test key in your tests',
      'xml',
      `<env name="MAIL_MAILER" value="mailvoidr"/>
<env name="MAILVOIDR_API_KEY" value="mailvoidr_test_your_key_here"/>`,
      'Add these to `phpunit.xml`, so your tests never email a real person.',
    ),
  ],
  sandbox: {
    note: NOTES.sandbox,
    code: `$messages = Mailvoidr::messages(['search' => 'Welcome', 'unread' => true]);
$message = Mailvoidr::message($messages->data[0]->id);
$source = Mailvoidr::messageRaw($messages->data[0]->id);

echo $message->subject, $message->htmlBody;

// Next page
Mailvoidr::messages(['cursor' => $messages->meta['next_cursor']]);

// Start clean before a test run
Mailvoidr::clearMessages();`,
  },
  newsletter: {
    note: NOTES.newsletter,
    code: `$audience = Mailvoidr::createAudience(['name' => 'Newsletter']);

Mailvoidr::addSubscriber($audience['id'], [
    'email' => 'riya@example.com',
    'first_name' => 'Riya',
    'tags' => ['beta'],
]);

Mailvoidr::createCampaign([
    'name' => 'March update',
    'audience_id' => $audience['id'],
    'from' => 'news@yourdomain.com',
    'subject' => 'What we shipped in March',
    'html' => '<p>...</p>',
]);`,
  },
  errors: {
    note: 'The facade throws a `MailvoidrException`. Laravel Mail throws its usual `TransportException` instead, with the same message.',
    code: `use Mailvoidr\\Laravel\\Exceptions\\MailvoidrException;

try {
    Mailvoidr::send($message);
} catch (MailvoidrException $e) {
    echo $e->statusCode;   // 401, 402 (plan limit), 403, 422, 429 ...
    echo $e->getMessage(); // what went wrong, in plain words
    print_r($e->errors);   // ['from' => ['The from field must be a valid email address.']]
}`,
  },
  options: {
    note: 'Settings live in `config/mailvoidr.php`, and the values above cover most apps. ' + NOTES.retries,
    code: `// Copy the settings file into your app:
// php artisan vendor:publish --tag=mailvoidr-config

return [
    'api_key' => env('MAILVOIDR_API_KEY'),
    'from_address' => env('MAILVOIDR_FROM_ADDRESS', env('MAIL_FROM_ADDRESS')),
    'from_name' => env('MAILVOIDR_FROM_NAME', env('MAIL_FROM_NAME')),
    'base_url' => env('MAILVOIDR_BASE_URL', 'https://api.mailvoidr.com/api/v1'),
];`,
  },
  methods: [
    ['Mail::send()', 'Send mailables and notifications', 'Any'],
    ['Mailvoidr::send()', 'Send an email or a template', 'Any'],
    ['Mailvoidr::sendBatch()', 'Send up to 100 separate emails at once', 'Any'],
    ['Mailvoidr::getSend()', 'Delivery status of one email', 'Live'],
    ['Mailvoidr::createAudience()', 'Create an audience', 'Live'],
    ['Mailvoidr::addSubscriber()', 'Add a person to an audience', 'Live'],
    ['Mailvoidr::createCampaign()', 'Save a draft campaign', 'Live'],
    ['Mailvoidr::messages()', 'List and search caught emails', 'Test'],
    ['Mailvoidr::message()', 'One caught email with its content and spam check', 'Test'],
    ['Mailvoidr::messageRaw()', 'Full source of a caught email', 'Test'],
    ['Mailvoidr::markAllMessagesRead()', 'Mark all caught emails as read', 'Test'],
    ['Mailvoidr::clearMessages()', 'Delete all caught emails', 'Test'],
    ['Mailvoidr::isLive()', 'Whether the app uses a live key', 'Any'],
    ['Mailvoidr::isSandbox()', 'Whether the app uses a test key', 'Any'],
  ],
  repo: 'https://github.com/mailvoidr/laravel',
};
