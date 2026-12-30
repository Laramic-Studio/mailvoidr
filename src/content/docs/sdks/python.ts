import { code } from '@/content/docs/builders';
import { groupedMethods, NOTES, snake, type SdkGuide } from './build';

export const PYTHON: SdkGuide = {
  slug: 'sdk-python',
  name: 'Python',
  packageName: 'mailvoidr',
  language: 'python',
  description: 'Send email from Python with a normal or async client, test it in the sandbox, and manage audiences and campaigns.',
  intro: ['Works with Python 3.9 and newer, including Django, Flask and FastAPI. Types are included.'],
  install: { code: 'pip install mailvoidr' },
  whileUnavailable: {
    title: 'Version 0.1.1 is coming to PyPI',
    body: 'Version 0.1.0 on PyPI returns the wrong text from `sandbox.messages.raw()`. Everything else works. If you need `raw()`, install the latest version from GitHub.',
    code: 'pip install git+https://github.com/mailvoidr/python',
  },
  send: {
    note: NOTES.send,
    code: `from mailvoidr import Mailvoidr

mailvoidr = Mailvoidr()  # reads MAILVOIDR_API_KEY

email = mailvoidr.emails.send({
    "from": "Acme <hello@yourdomain.com>",
    "to": "riya@example.com",  # or a list, up to 50 people
    "subject": "Welcome to Acme",
    "html": "<h1>Hey Riya</h1>",
    "track_opens": True,
})

print(email["id"], email["status"])  # "queued"`,
  },
  attachments: {
    note: NOTES.attachments,
    code: `from pathlib import Path

mailvoidr.emails.send({
    "from": "hello@yourdomain.com",
    "to": "riya@example.com",
    "subject": "Your invoice",
    "html": '<img src="cid:logo"><p>Your invoice is attached.</p>',
    "attachments": [
        {"filename": "invoice.pdf", "content": Path("invoice.pdf").read_bytes()},
        {"filename": "logo.png", "content": Path("logo.png").read_bytes(), "content_id": "logo"},
    ],
})`,
  },
  template: {
    note: NOTES.template,
    code: `mailvoidr.emails.send({
    "from": "hello@yourdomain.com",
    "to": "riya@example.com",
    "template_id": "YOUR_TEMPLATE_ID",
    "variables": {"name": "Riya"},
})`,
  },
  status: {
    note: NOTES.status,
    code: `status = mailvoidr.emails.get(email["id"])

print(status["status"])
for person in status["recipients"]:
    print(person["address"], person["status"])`,
  },
  idempotency: {
    note: NOTES.idempotency,
    code: `mailvoidr.emails.send(message, idempotency_key=f"welcome-{user.id}")`,
  },
  batch: {
    note: NOTES.batch,
    code: `batch = mailvoidr.emails.send_batch(
    [
        {"from": "hello@yourdomain.com", "to": "riya@example.com", "subject": "Your receipt, Riya", "text": "Thanks!"},
        {"from": "hello@yourdomain.com", "to": "sam@example.com", "subject": "Your receipt, Sam", "text": "Thanks!"},
    ],
    idempotency_key="receipts-march-1",
)

for result in batch["results"]:
    if result["success"]:
        print(result["index"], result["id"])
    else:
        print(result["index"], result["error"])`,
  },
  extras: [
    code(
      'async',
      'Async apps',
      'python',
      `from mailvoidr import AsyncMailvoidr

async def welcome(message):
    async with AsyncMailvoidr() as mailvoidr:
        await mailvoidr.emails.send(message)`,
      'For FastAPI and other asyncio apps, use `AsyncMailvoidr`. It has the same methods, and you `await` each one.',
    ),
  ],
  sandbox: {
    note: NOTES.sandbox,
    code: `mailvoidr = Mailvoidr("mailvoidr_test_...")

page = mailvoidr.sandbox.messages.list(search="Welcome", unread=True)
message = mailvoidr.sandbox.messages.get(page["data"][0]["id"])
source = mailvoidr.sandbox.messages.raw(page["data"][0]["id"])

print(message["subject"], message["html_body"])

# Next page
mailvoidr.sandbox.messages.list(cursor=page["meta"]["next_cursor"])

# Start clean before a test run
mailvoidr.sandbox.messages.clear()`,
  },
  newsletter: {
    note: NOTES.newsletter,
    code: `audience = mailvoidr.audiences.create({"name": "Newsletter"})

mailvoidr.audiences.add_subscriber(audience["id"], {
    "email": "riya@example.com",
    "first_name": "Riya",
    "tags": ["beta"],
})

mailvoidr.campaigns.create({
    "name": "March update",
    "audience_id": audience["id"],
    "from": "news@yourdomain.com",
    "subject": "What we shipped in March",
    "html": "<p>...</p>",
})`,
  },
  errors: {
    note: 'A failed request raises a `MailvoidrError`. `status` is 0 when there was no answer at all.',
    code: `from mailvoidr import MailvoidrError

try:
    mailvoidr.emails.send(message)
except MailvoidrError as err:
    print(err.status)   # 401, 402 (plan limit), 403, 422, 429 ...
    print(err.message)  # what went wrong, in plain words
    print(err.errors)   # {"from": ["The from field must be a valid email address."]}`,
  },
  options: {
    note: NOTES.retries,
    code: `import httpx

mailvoidr = Mailvoidr(
    "mailvoidr_live_...",
    timeout=10.0,                # seconds, default 30
    max_retries=3,               # default 2
    http_client=httpx.Client(),  # optional, for a proxy or custom settings
)`,
  },
  methods: groupedMethods((group, method) => `${group}.${snake(method)}()`),
  repo: 'https://github.com/mailvoidr/python',
};
