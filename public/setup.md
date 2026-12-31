# Set up Mailvoidr

You are an AI coding agent. The person you work with wants to send email from their app with Mailvoidr. This file tells you everything you need. Follow the steps in order, and ask the person whenever a step needs something only they can do (creating keys, adding DNS records).

Mailvoidr sends transactional email (receipts, password resets, invites, alerts) through a REST API or SMTP, and has a sandbox that catches test email so no real person receives it.

- Website and dashboard: https://mailvoidr.com
- Docs: https://mailvoidr.com/docs
- API base URL: `https://api.mailvoidr.com/api/v1`

## 1. Look at the project first

Before writing code, find out:

- The language and framework, and how the project already sends email (an SMTP mailer, another provider's SDK, nothing yet).
- Where secrets live (`.env`, a secrets manager) so the API key goes there, never into source code.

If the project already uses SMTP (Laravel Mail, Nodemailer, Django email, Rails ActionMailer), switching to Mailvoidr SMTP is often only a config change. Otherwise use the REST API.

## 2. Get an API key

Ask the person to sign up at https://mailvoidr.com/register (free, no card) and create a key in **Dashboard → API keys**. There are two kinds:

| Key | Prefix | What it does |
| --- | --- | --- |
| Test | `mailvoidr_test_…` | Same endpoint, but email is caught in the sandbox inbox. Nothing is delivered and no credits are used. Any `from` address works. |
| Live | `mailvoidr_live_…` | Sends real email. The `from` address must be on a domain verified in the workspace. |

Start with a **test key**. Store it as `MAILVOIDR_API_KEY` in the project's environment. Never print it, log it or commit it.

## 3. Send an email (REST API)

`POST https://api.mailvoidr.com/api/v1/mail/send`

Headers:

- `Authorization: Bearer $MAILVOIDR_API_KEY`
- `Content-Type: application/json`
- `Idempotency-Key: <your unique id>` (optional, recommended: a retry with the same key and body sends the email only once)

```bash
curl https://api.mailvoidr.com/api/v1/mail/send \
  -X POST \
  -H "Authorization: Bearer $MAILVOIDR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "hello@yourdomain.com",
    "to": ["jane@example.com"],
    "subject": "Welcome",
    "html": "<p>Thanks for signing up!</p>"
  }'
```

Body fields:

| Field | Type | Notes |
| --- | --- | --- |
| `from` | string | Required. Verified domain for live keys; anything for test keys. |
| `from_name` | string | Sender name shown to the recipient. |
| `to` | string[] | Required. 1 to 50 addresses. |
| `cc`, `bcc` | string[] | Optional. Up to 50 each. |
| `reply_to` | string | Optional. |
| `subject` | string | Required, unless `template_id` is set. |
| `html`, `text` | string | At least one, unless `template_id` is set. |
| `template_id` | string | Send a template saved in the dashboard instead of `html`/`text`. |
| `template_version_id` | string | Pin a template version. Defaults to the current one. |
| `variables` | object | Values for the template's `{{placeholders}}`. |
| `track_opens`, `track_clicks` | boolean | Open and click tracking for HTML email. On by default on paid plans; the Free plan has no tracking. |
| `attachments` | array | Files, up to 10 MB in total: `[{ "filename": "invoice.pdf", "content": "<base64>" }]`. Optional `content_type`, and `content_id` to show a picture in the HTML with `<img src="cid:...">`. The Node.js and Python packages also take raw bytes as `content`. |
| `headers` | object | Extra email headers, such as `{ "List-Unsubscribe": "<https://...>" }`, `References` or `In-Reply-To`. Up to 50. Headers Mailvoidr sets itself (`From`, `Subject`, `Message-ID` and so on) are refused. |

A successful send returns **202** with the send `id` and `status` (usually `queued`). Check a send later with `GET /api/v1/mail/sends/{id}`.

### Many emails at once

To send different emails to many people (receipts, reminders, alerts), use `POST /api/v1/mail/send/batch` with `{ "emails": [ ... ] }`: up to 100 emails, each with the same fields as a single send. On plans that allow fewer than 100 emails a minute, that lower number is the most one batch can hold.

- It returns **202** when at least one email was accepted, so always check every item in `results`. Each has `index` and `success`, plus `id` when accepted or `error` when refused.
- Always send an `Idempotency-Key`. After a timeout or a lost connection some emails may already be out: send the same batch again with the same key, and those are not sent twice.
- In the SDKs it is `emails.sendBatch(emails, { idempotencyKey })` for Node.js and `emails.send_batch(emails, idempotency_key=...)` for Python.

### In code

For Node.js and TypeScript (also Bun, Deno and edge runtimes) there is an official SDK:

```bash
npm install @mailvoidr/node
```

```ts
import { Mailvoidr } from "@mailvoidr/node";

const mailvoidr = new Mailvoidr(); // reads MAILVOIDR_API_KEY
const email = await mailvoidr.emails.send({
  from: "hello@yourdomain.com",
  to: "jane@example.com",
  subject: "Welcome",
  html: "<p>Thanks for signing up!</p>",
});
console.log(email.id, email.status); // "queued"
```

Errors throw a `MailvoidrError`. Pass `{ idempotencyKey: "..." }` as the second argument to `emails.send` so a retry never sends twice.

Without an SDK, use the language's normal HTTP client. For example, with `fetch`:

```ts
const res = await fetch("https://api.mailvoidr.com/api/v1/mail/send", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.MAILVOIDR_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    from: "hello@yourdomain.com",
    to: ["jane@example.com"],
    subject: "Welcome",
    html: "<p>Thanks for signing up!</p>",
  }),
});
if (!res.ok) throw new Error(`Mailvoidr ${res.status}: ${await res.text()}`);
```

For Python there is an official SDK:

```bash
pip install mailvoidr
```

```python
from mailvoidr import Mailvoidr

mailvoidr = Mailvoidr()  # reads MAILVOIDR_API_KEY
email = mailvoidr.emails.send({
    "from": "hello@yourdomain.com",
    "to": "jane@example.com",
    "subject": "Welcome",
    "html": "<p>Thanks for signing up!</p>",
})
```

`AsyncMailvoidr` works the same way for asyncio apps.

There are SDKs for more languages and frameworks, with install steps: https://mailvoidr.com/docs/sdks

## 4. Or send over SMTP

The person creates SMTP credentials in **Dashboard → SMTP**.

- Live mail: host `app.mailvoidr.com`, port `2525`, STARTTLS (not SSL/TLS on connect).
- Sandbox: port `587`, with the test credentials shown in **Dashboard → SMTP → Test**. Never point production traffic at it.

## 5. Check the test email

With a test key, the email lands in **Dashboard → Sandbox** instead of a real inbox. Ask the person to open it there: it shows the rendered email, a spam score and HTML problems in email clients. Fix anything it flags before going live.

## 6. Go live

1. The person adds their sending domain in **Dashboard → Domains** and adds the DNS records it shows (SPF, DKIM, DMARC). They then click verify.
2. They create a **live** key and put it in production's environment as `MAILVOIDR_API_KEY`.
3. Use a `from` address on that verified domain.

## 7. Delivery events (optional)

To react to deliveries, bounces, opens or clicks, the person adds an HTTPS endpoint in **Dashboard → Webhooks**. Each request carries:

- `Mailvoidr-Event`, for example `email.delivered`
- `Mailvoidr-Signature`: `t={unix_ts},v1={hex_hmac}`, an HMAC-SHA256 of `{t}.{raw body}` with the endpoint's secret. Verify it before trusting the request.
- `Mailvoidr-Delivery-Id`, to ignore duplicates.

Email events: `email.queued`, `email.sent`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.deferred`, `email.failed`, `email.complained`.

## Errors

| Status | Meaning | What to do |
| --- | --- | --- |
| 202 | Accepted and queued | Keep the `id`. |
| 401 | Missing or wrong API key | Check the `Authorization` header and key prefix. |
| 402 | Plan email limit reached | The person upgrades or waits for the limit to reset. |
| 403 | Live sending off, wrong key type or missing scope | Read the message in the response. |
| 409 | Same `Idempotency-Key` still being processed | Wait, then retry. |
| 422 | Invalid fields | Read the `errors` object. |
| 429 | Rate limit | Retry with exponential backoff. |

## Connect Mailvoidr to your own tools (MCP)

Mailvoidr also has an MCP server, so an AI assistant can send test email to the sandbox, read caught email with its spam report, and look at send logs and analytics.

- URL: `https://api.mailvoidr.com/mcp`
- Claude Code: `claude mcp add --transport http mailvoidr https://api.mailvoidr.com/mcp --header "Authorization: Bearer mailvoidr_test_YOUR_KEY"`
- Claude.ai and ChatGPT: add a custom connector with the URL above and sign in. No key needed.

It never deletes anything, saves campaigns only as drafts, and with a test key only reaches the sandbox.

## When you are done

Tell the person what you changed, which environment variable to set, and how to send a test email to check it works.
