import { mailSendUrl } from '@/content/marketing/home';
import {
  DOCS_SEND_ERROR_SAMPLE,
  DOCS_SEND_RESPONSE_SAMPLE,
} from '@/content/docs/samples';
import type { DocsEndpoint, DocsPage, DocsSection, DocsTocItem } from '@/content/docs/types';
import { MCP_ENABLED, MCP_OAUTH_ENABLED, MCP_URL } from '@/lib/mcp';

const SEND_URL = mailSendUrl();
const MAIL_API_URL = SEND_URL.replace(/\/send$/, '');

function links(
  id: string,
  title: string,
  linksList: { href: string; label: string }[],
  body?: string,
): DocsSection {
  return { id, title, kind: 'links', body, links: linksList };
}

function prose(
  id: string,
  title: string,
  paragraphs: string[],
  callout?: { title: string; body: string; link?: { to: string; label: string } },
): DocsSection {
  return { id, title, kind: 'prose', paragraphs, callout };
}

function code(id: string, title: string, language: string, codeText: string, body?: string): DocsSection {
  return { id, title, kind: 'code', language, code: codeText, body };
}

function table(
  id: string,
  title: string,
  columns: string[],
  rows: string[][],
  body?: string,
): DocsSection {
  return { id, title, kind: 'table', columns, rows, body };
}

function endpoints(id: string, title: string, list: DocsEndpoint[], body?: string): DocsSection {
  return { id, title, kind: 'endpoints', endpoints: list, body };
}

const DOMAIN_CALLOUT = {
  title: 'Heads up',
  body: "You'll need a verified sending domain before live sending.",
  link: { to: '/docs/verify-domain', label: 'Verify a domain' },
};

const DEFAULT_NEXT = [
  { href: '/docs/quickstart', label: 'Quickstart guide' },
  { href: '/docs/api-reference', label: 'API reference' },
  { href: '/docs/webhooks', label: 'Webhooks' },
  { href: '/docs/testing-overview', label: 'Sandbox testing' },
];

const AI_AGENTS_PAGE: DocsPage = {
  title: 'AI agents (MCP)',
  description: 'Connect Claude, Cursor or any MCP client to your MailVoidr workspace.',
  sections: [
    prose('intro', 'What it does', [
      'MailVoidr runs a Model Context Protocol (MCP) server. AI agents can send test emails to your sandbox, list and read captured mail, and check spam score and HTML client support.',
      'Agents can also work with the rest of your workspace: read send logs and analytics, write templates, manage newsletter audiences and draft campaigns, and set up domains, webhooks, virtual emails and whitelisted IPs.',
      'Agents never delete anything and never send or schedule a campaign. Campaigns are saved as drafts for you to review and send from the dashboard.',
      'Authenticate with a test API key (`mailvoidr_test_…`). Test keys only reach your sandbox, so nothing is delivered to real people.',
    ]),
    ...(MCP_OAUTH_ENABLED
      ? [
          prose('claude-ai', 'Claude.ai and ChatGPT', [
            `Add a custom connector with the URL ${MCP_URL}. Your browser opens MailVoidr: sign in and click Allow. No API key needed.`,
            'If your account can send live email, the Allow page also has an "Allow sending real email" switch, off by default. With it on, the app can email real people, but it shows you each email first. Click Send on the preview, or tell the assistant to send it. Nothing goes out until you do.',
            'Each connected app shows under Dashboard → API keys → Connected apps, where you can disconnect it.',
          ]),
        ]
      : []),
    code(
      'claude-code',
      'Claude Code',
      'bash',
      `claude mcp add --transport http mailvoidr ${MCP_URL} \\
  --header "Authorization: Bearer mailvoidr_test_YOUR_KEY"`,
    ),
    code(
      'cursor',
      'Cursor',
      'json',
      JSON.stringify(
        { mcpServers: { mailvoidr: { url: MCP_URL, headers: { Authorization: 'Bearer mailvoidr_test_YOUR_KEY' } } } },
        null,
        2,
      ),
      'Add to `~/.cursor/mcp.json`.',
    ),
    table(
      'tools',
      'Tools',
      ['Tool', 'Scope', 'What it does'],
      [
        ['send_sandbox_email', '`sandbox.send`', 'Capture a test email in the sandbox'],
        ['list_sandbox_messages', 'sandbox.messages.read', 'List captured emails with scores'],
        ['get_sandbox_message', 'sandbox.messages.read', 'Body, headers, spam rules, HTML issues'],
        ['get_sandbox_message_raw', 'sandbox.messages.read', 'Raw MIME source'],
        ['get_sandbox_inbox', 'sandbox.messages.read', 'Inbox name and counts'],
        ['mark_sandbox_messages_read', 'sandbox.messages.write', 'Mark all as read'],
      ],
    ),
    table(
      'workspace-tools',
      'Workspace tools',
      ['Tool', 'Scope', 'What it does'],
      [
        ['list_email_sends', '`workspace.read`', 'Send log with status filters'],
        ['get_email_send', '`workspace.read`', 'One send with its delivery timeline'],
        ['get_dashboard_overview', '`workspace.read`', 'Volume, delivery and bounce rates, plan usage'],
        ['get_analytics', '`workspace.read`', 'Overview, engagement, domain, template or API reports'],
        ['search_workspace', '`workspace.read`', 'Search sends, templates, domains and virtual emails'],
        ['list_templates', '`workspace.read`', 'Email templates'],
        ['get_template', '`workspace.read`', 'Template content and variables'],
        ['preview_template', '`workspace.read`', 'Render a template with sample variables'],
        ['create_template', '`workspace.write`', 'Create a template'],
        ['update_template', '`workspace.write`', 'Edit template details or content'],
        ['list_audiences', '`workspace.read`', 'Newsletter audiences'],
        ['create_audience', '`workspace.write`', 'Create an audience'],
        ['list_subscribers', '`workspace.read`', 'Subscribers by audience, status or tag'],
        ['add_subscriber', '`workspace.write`', 'Add one subscriber (double opt-in rules apply)'],
        ['list_signup_forms', '`workspace.read`', 'Signup forms'],
        ['list_campaigns', '`workspace.read`', 'Newsletter campaigns'],
        ['get_campaign', '`workspace.read`', 'One campaign, optionally with its report'],
        ['create_campaign', '`workspace.write`', 'Create a draft campaign'],
        ['update_campaign', '`workspace.write`', 'Edit a draft campaign'],
        ['list_domains', '`workspace.read`', 'Sending domains and their DNS records'],
        ['add_domain', '`workspace.write`', 'Add a sending domain'],
        ['verify_domain', '`workspace.write`', 'Check DNS and verify a domain'],
        ['list_webhooks', '`workspace.read`', 'Webhook endpoints and event types'],
        ['list_webhook_deliveries', '`workspace.read`', 'Recent webhook deliveries'],
        ['create_webhook', '`workspace.write`', 'Create a webhook endpoint'],
        ['list_virtual_emails', '`workspace.read`', 'Virtual email addresses'],
        ['create_virtual_email', '`workspace.write`', 'Create a virtual email address'],
        ['list_virtual_email_messages', '`workspace.read`', 'Mail received by a virtual email'],
        ['get_virtual_email_message', '`workspace.read`', 'Read one received email'],
        ['list_whitelisted_ips', '`workspace.read`', 'Whitelisted sending IPs'],
        ['add_whitelisted_ip', '`workspace.write`', 'Whitelist a sending IP'],
        ['get_workspace', '`workspace.read`', 'The workspace the agent works in'],
      ],
      'Workspace tools act on the API key\'s workspace and follow your plan limits. Keys created with all scopes, and apps connected with OAuth, get `workspace.read` and `workspace.write`.',
    ),
    prose('privacy', 'Privacy', [
      'Whatever a tool returns, including email content, is sent to your AI provider. Revoke the key at any time under Dashboard → API keys.',
      'Requests are rate limited per key and appear in your API logs.',
    ]),
  ],
};

export const DOCS_PAGES: Record<string, DocsPage> = {
  introduction: {
    title: 'Introduction',
    description: 'What Mailvoidr is, who it is for, and how the pieces fit together.',
    sections: [
      prose('overview', 'Overview', [
        'Mailvoidr is an email workspace for developers: send transactional mail from a REST API or SMTP relay, capture test traffic in a sandbox inbox, and trace every delivery with logs, analytics, and webhooks.',
        'Each team works inside a workspace with shared domains, templates, API keys, and SMTP credentials.',
      ]),
      prose('pieces', 'Core pieces', [
        'Send — `POST /api/v1/mail/send` or SMTP on port 2525 for live mail.',
        'Sandbox — SMTP on port 587 captures test messages without spending credits.',
        'Virtual inboxes — disposable addresses with TTL for QA flows.',
        'Domains — verify SPF and DKIM before you send from your own domain.',
        'Webhooks — signed callbacks for queued, sent, delivered, bounced, opened, and clicked events.',
      ]),
      links('next', 'Next steps', [
        { href: '/docs/quickstart', label: 'Send your first email' },
        { href: '/docs/authentication', label: 'Create an API key' },
        { href: '/docs/testing-overview', label: 'Set up sandbox testing' },
        { href: '/docs/verify-domain', label: 'Verify a sending domain' },
      ]),
    ],
  },

  quickstart: {
    title: 'Quickstart',
    description: 'Send a verified email from your domain using the HTTP API — with logs and webhooks ready in the dashboard.',
    sections: [
      prose(
        'intro',
        'Introduction',
        [
          'Mailvoidr exposes `POST /api/v1/mail/send` for production traffic and a sandbox SMTP listener on port 587 for test mail. Every outbound send is logged; verified domains get DKIM signing.',
        ],
        DOMAIN_CALLOUT,
      ),
      code(
        'auth',
        'Authenticate',
        'bash',
        'export MAILVOIDR_API_KEY="mailvoidr_live_your_key_here"',
        'Every request uses `Authorization: Bearer` with a scoped API key from the dashboard.',
      ),
      {
        id: 'send',
        title: 'Send your first email',
        kind: 'send-tabs',
        body: 'Pick a language tab — each example calls `POST /api/v1/mail/send` with the same JSON body.',
      },
      code(
        'response',
        'Inspect the response',
        'json',
        JSON.stringify(DOCS_SEND_RESPONSE_SAMPLE, null, 2),
        'A successful send returns 202 Accepted with the send ID and queued status. Look it up in Email logs.',
      ),
      code(
        'errors',
        'Handle errors',
        'json',
        JSON.stringify(DOCS_SEND_ERROR_SAMPLE, null, 2),
        'Errors return JSON with success: false, an error string, and optional field-level errors.',
      ),
      links('next', 'Next steps', DEFAULT_NEXT),
    ],
  },

  authentication: {
    title: 'Authentication',
    description: 'API keys for the send API and JWT sessions for the dashboard.',
    sections: [
      prose('intro', 'Two auth paths', [
        'The dashboard SPA uses JWT bearer tokens obtained from `POST /api/v1/auth/login`. Tokens refresh silently while you work.',
        'The public mail API uses workspace API keys. Create them under Dashboard → API keys. Pass `Authorization: Bearer mailvoidr_live_…` or `mailvoidr_test_…` on every request.',
      ]),
      prose('environments', 'Live vs test keys', [
        'Live keys (`mailvoidr_live_…`) send real mail and require a verified domain. Test keys (`mailvoidr_test_…`) route `POST /api/v1/mail/send` to your sandbox inbox — same endpoint, no credits consumed.',
        'Older keys that start with `mvdr_live_` or `mvdr_test_` keep working.',
        'Each key belongs to the workspace that was selected when you created it. Switching workspaces in the dashboard does not change what a key can reach. Deleting a workspace also stops its keys.',
        'Keys are shared by the workspace. Everyone in it can see them, and owners and admins can create, view, rotate and revoke them. A key keeps working when the person who created it leaves, so rotate any key they had a copy of.',
        'Use test keys in CI and staging. Swap to a live key only when you are ready for production delivery.',
      ]),
      table('scopes', 'API key scopes', ['Scope', 'Environment', 'Grants'], [
        ['send.write', 'Live', 'Queue mail via `POST /api/v1/mail/send` and read its status via `GET /api/v1/mail/sends/{id}`'],
        ['logs.read', 'Live', 'Reserved. No API key endpoint uses it yet'],
        ['domains.read', 'Live', 'Reserved. No API key endpoint uses it yet'],
        ['templates.read', 'Live', 'Reserved. No API key endpoint uses it yet'],
        ['analytics.read', 'Live', 'Reserved. No API key endpoint uses it yet'],
        ['audiences.write', 'Live', 'Create audiences and add subscribers'],
        ['campaigns.write', 'Live', 'Create draft campaigns'],
        ['sandbox.send', 'Test', 'Capture mail via `POST /api/v1/mail/send`'],
        ['sandbox.messages.read', 'Test', 'Read captured sandbox messages'],
        ['sandbox.messages.write', 'Test', 'Delete or mutate sandbox messages'],
      ]),
      prose('rotation', 'Rotation and security', [
        'Keys are shown once at creation — store them in a secrets manager. Revoke a compromised key immediately; the token stops working on the next request.',
        'Scope keys to the minimum permissions your service needs. A worker that only sends mail needs `send.write`, not `analytics.read`.',
      ]),
      code('example', 'Example header', 'bash', 'curl -H "Authorization: Bearer $MAILVOIDR_API_KEY" ...'),
      links('next', 'Next steps', [
        { href: '/docs/send-first-email', label: 'Send your first email' },
        { href: '/docs/smtp', label: 'SMTP credentials' },
        { href: '/docs/errors', label: 'Errors and rate limits' },
        { href: '/docs/api-reference', label: 'API reference' },
      ]),
    ],
  },

  'send-first-email': {
    title: 'Send your first email',
    description: 'Request body, headers, and response fields for `POST /api/v1/mail/send`.',
    sections: [
      endpoints('endpoint', 'Endpoint', [{ method: 'POST', path: SEND_URL }]),
      prose('intro', 'Access', ['Requires a send-scoped API key (`send.write` for live, `sandbox.send` for test). Returns 202 when the message is accepted into the queue.'], DOMAIN_CALLOUT),
      table('headers', 'Headers', ['Header', 'Required', 'Value'], [
        ['Authorization', 'Yes', 'Bearer {api_key}'],
        ['Content-Type', 'Yes', '`application/json`'],
        ['Idempotency-Key', 'No', 'Your own unique ID for this email, so a retry never sends it twice. Max 255 chars.'],
      ]),
      table('body', 'Request body', ['Field', 'Type', 'Required', 'Description'], [
        ['from', 'string', 'Yes', 'Sender email on a verified domain (live) or any address (test). Max 255 chars.'],
        ['from_name', 'string', 'No', 'Display name shown to recipients. Max 255 chars.'],
        ['to', 'string[]', 'Yes', 'Recipient addresses. Min 1, max 50.'],
        ['cc', 'string[]', 'No', 'Carbon-copy recipients. Max 50 combined with to and bcc.'],
        ['bcc', 'string[]', 'No', 'Blind carbon-copy recipients. Max 50 combined.'],
        ['subject', 'string', 'Yes*', 'Email subject. Optional when `template_id` is set — uses rendered template subject.'],
        ['html', 'string', 'One of html/text', 'HTML body. Required if text is omitted.'],
        ['text', 'string', 'One of html/text', 'Plain-text body. Required if html is omitted.'],
        ['reply_to', 'string', 'No', 'Reply-To header override. Valid email, max 255 chars.'],
        ['template_id', 'string', 'One of body/template', 'Workspace template ID — renders HTML instead of html/text.'],
        ['template_version_id', 'string', 'No', 'Pin a template version. Defaults to current.'],
        ['variables', 'object', 'No', 'Values for `{{placeholders}}` when using `template_id`.'],
        ['track_opens', 'boolean', 'No', 'Embed a tracking pixel in HTML sends. Default false.'],
        ['track_clicks', 'boolean', 'No', 'Rewrite links for click tracking in HTML sends. Default false.'],
      ]),
      { id: 'example', title: 'Example request', kind: 'send-tabs' },
      table('response-fields', 'Response fields', ['Field', 'Type', 'Description'], [
        ['success', 'boolean', 'true on acceptance.'],
        ['id', 'integer', 'Send ID — use with `GET /api/v1/mail/sends/{id}` or webhooks.'],
        ['message_id', 'string', 'RFC Message-ID assigned to the outbound message.'],
        ['status', 'string', 'Initial status, typically queued.'],
        ['email_usage', 'object', 'used, limit, and remaining counts for the workspace plan (live only).'],
      ]),
      code('response', 'Example response', 'json', JSON.stringify(DOCS_SEND_RESPONSE_SAMPLE, null, 2)),
      code('idempotency', 'Retry safely', 'bash', `curl ${SEND_URL} \\
  -X POST \\
  -H "Authorization: Bearer $MAILVOIDR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: order-1842-receipt" \\
  -d '{
    "from": "hello@mail.yourdomain.com",
    "to": ["riya@example.com"],
    "subject": "Your receipt",
    "html": "<p>Thanks for your order.</p>"
  }'`,
        'If a request times out, you cannot tell whether the email was sent. Add an `Idempotency-Key` header and retry with the same key and body: the email goes out once, and you get the original response back.'),
      prose('idempotency-rules', 'How keys behave', [
        'Use a new key for each email, such as an order or event ID. Keys are remembered for 24 hours, and a replayed response carries the header `Idempotent-Replayed: true`.',
        'Failed requests are not remembered, so you can fix the problem and retry with the same key. Reusing a key with a different body returns 422. Retrying while the first request is still running can return 409: wait a moment and try again.',
      ]),
      links('next', 'Next steps', [
        { href: '/docs/templates', label: 'Use a template' },
        { href: '/docs/webhooks', label: 'Subscribe to events' },
        { href: '/docs/smtp', label: 'Send over SMTP instead' },
      ]),
    ],
  },

  templates: {
    title: 'Templates',
    description: 'Send versioned HTML templates with dynamic variables through `POST /api/v1/mail/send`.',
    sections: [
      prose('intro', 'Overview', [
        'Templates are reusable HTML designs stored in your workspace. Each template has a version history — publish a new version without breaking sends that pin an older one.',
        'Create and edit templates in Dashboard → Templates, or copy a starter from the Template marketplace. Send them with your API key on the same endpoint as regular mail.',
      ]),
      prose('variables', 'Variables', [
        'Use `{{variable_name}}` placeholders in the subject and HTML body. Define defaults when creating the template in the dashboard; override per send with the variables object.',
        'Unknown placeholders are left as-is. Required variables without a default must be supplied at send time or validation fails.',
      ]),
      table('send-fields', 'Send with a template', ['Field', 'Type', 'Required', 'Description'], [
        ['template_id', 'string', 'Yes', 'Template ID from Dashboard → Templates.'],
        ['variables', 'object', 'No', 'Key/value pairs merged into `{{placeholders}}`. Keys match variable names.'],
        ['template_version_id', 'string', 'No', 'Pin a specific version. Omit to use the current published version.'],
        ['subject', 'string', 'No', 'Override the template subject. Defaults to the rendered template subject.'],
        ['from', 'string', 'Yes', 'Sender on a verified domain (same as a normal send).'],
        ['to', 'string[]', 'Yes', 'Recipients — up to 50.'],
        ['html / text', '—', 'No', 'Do not send body fields when using `template_id`.'],
      ]),
      code('example', 'Example request', 'json', JSON.stringify({
        from: 'hello@mail.yourdomain.com',
        to: ['riya@example.com'],
        template_id: '01HXYZ…',
        variables: {
          name: 'Riya',
          reset_url: 'https://app.acme.com/reset/abc123',
        },
        track_opens: true,
      }, null, 2), `POST ${SEND_URL} with Authorization: Bearer {api_key}. Returns 202 with the same response shape as a regular send.`),
      prose('versions', 'Versioning', [
        'Every HTML edit publishes a new version. Sends without `template_version_id` always use the latest current version.',
        'Pin `template_version_id` when you need a stable render — for example during a gradual rollout or A/B test.',
      ]),
      prose('marketplace', 'Marketplace', [
        'Browse starter designs under Dashboard → Template marketplace. Adding one copies it into your workspace library where you can customize HTML and variables before sending.',
      ]),
      links('next', 'Next steps', [
        { href: '/docs/send-first-email', label: 'Send API reference' },
        { href: '/docs/testing-overview', label: 'Test in sandbox first' },
        { href: '/docs/webhooks', label: 'Track delivery events' },
      ]),
    ],
  },

  'newsletter-api': {
    title: 'Newsletter API',
    description: 'Create audiences, add subscribers and draft campaigns from your own code.',
    sections: [
      endpoints('endpoints', 'Endpoints', [
        { method: 'POST', path: '/api/v1/mail/audiences', description: 'Create an audience' },
        { method: 'POST', path: '/api/v1/mail/audiences/{audience}/subscribers', description: 'Add a subscriber' },
        { method: 'POST', path: '/api/v1/mail/campaigns', description: 'Create a draft campaign' },
      ]),
      prose('access', 'Access', [
        'Use a live API key with `audiences.write` for audiences and subscribers, and `campaigns.write` for campaigns. Live sending must be enabled on your account.',
        'Requests act on the workspace the API key was created in. Your plan limits apply.',
      ]),
      code('create-audience', 'Create an audience', 'bash', `curl ${MAIL_API_URL}/audiences \\
  -X POST \\
  -H "Authorization: Bearer $MAILVOIDR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{
    "name": "Product updates",
    "from_name": "Acme"
  }'`, 'Returns 201 with an `audience` object. Save its `id` to add subscribers.'),
      table('audience-fields', 'Audience fields', ['Field', 'Type', 'Required', 'Description'], [
        ['name', 'string', 'Yes', 'Audience name. Max 120 chars.'],
        ['description', 'string', 'No', 'A note for your team. Max 2,000 chars.'],
        ['double_opt_in', 'boolean', 'No', 'Ask new subscribers to confirm by email. Default true. Always on for the Free plan.'],
        ['from_name', 'string', 'No', 'Default sender name for campaigns. Max 120 chars.'],
        ['from_email', 'string', 'No', 'Default sender address.'],
      ]),
      code('add-subscriber', 'Add a subscriber', 'bash', `curl ${MAIL_API_URL}/audiences/AUDIENCE_ID/subscribers \\
  -X POST \\
  -H "Authorization: Bearer $MAILVOIDR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{
    "email": "riya@example.com",
    "first_name": "Riya",
    "tags": ["customer"]
  }'`, 'Returns 201 with a `subscriber` object. Adding an address that is already in the workspace updates it instead of creating a duplicate.'),
      table('subscriber-fields', 'Subscriber fields', ['Field', 'Type', 'Required', 'Description'], [
        ['email', 'string', 'Yes', 'Subscriber address.'],
        ['first_name', 'string', 'No', 'Max 120 chars.'],
        ['last_name', 'string', 'No', 'Max 120 chars.'],
        ['fields', 'object', 'No', 'Your own custom data.'],
        ['tags', 'string[]', 'No', 'Tags to add. Max 60 chars each.'],
        ['consent_attested', 'boolean', 'Sometimes', 'Set to true to confirm the person agreed to get your emails. Needed when double opt-in is off.'],
        ['consent_text', 'string', 'No', 'How and when they agreed. Max 2,000 chars.'],
      ]),
      prose('opt-in', 'Double opt-in', [
        'With double opt-in on, a new subscriber starts as `pending` and gets a confirmation email. They receive campaigns only after they confirm.',
        'People who unsubscribed, bounced or marked your mail as spam cannot be added again. The request returns 422.',
      ]),
      code('create-campaign', 'Create a campaign', 'bash', `curl ${MAIL_API_URL}/campaigns \\
  -X POST \\
  -H "Authorization: Bearer $MAILVOIDR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Accept: application/json" \\
  -d '{
    "name": "December update",
    "audience_id": "AUDIENCE_ID",
    "from": "hello@mail.yourdomain.com",
    "subject": "What we shipped in December",
    "html": "<h1>December update</h1><p>Here is what is new.</p>"
  }'`, 'Returns 201 with a `campaign` object. The campaign is always saved as a draft: review and send it from Dashboard → Campaigns. Send only `name` to create an empty draft.'),
      table('campaign-fields', 'Campaign fields', ['Field', 'Type', 'Required', 'Description'], [
        ['name', 'string', 'Yes', 'Campaign name, seen only by your team. Max 160 chars.'],
        ['audience_id', 'string', 'No', 'Who gets it. Without it, only `name` is saved.'],
        ['from', 'string', 'With audience_id', 'Sender address on a verified domain.'],
        ['subject', 'string', 'Or template_id', 'Email subject. Max 200 chars.'],
        ['html', 'string', 'Or template_id', 'HTML body.'],
        ['template_id', 'string', 'No', 'Use a workspace template for the subject and body.'],
        ['variables', 'object', 'No', 'Values for the template placeholders.'],
        ['text', 'string', 'No', 'Plain-text version.'],
        ['preview_text', 'string', 'No', 'Short text shown after the subject in inboxes. Max 200 chars.'],
        ['from_name', 'string', 'No', 'Sender name. Defaults to the audience sender name.'],
        ['reply_to', 'string', 'No', 'Address that receives replies.'],
      ]),
      links('next', 'Next steps', [
        { href: '/docs/authentication', label: 'API key scopes' },
        { href: '/docs/verify-domain', label: 'Verify a domain' },
        { href: '/docs/errors', label: 'Errors and rate limits' },
      ]),
    ],
  },

  batching: {
    title: 'Batching',
    description: 'Sending to many recipients.',
    sections: [
      prose('today', 'Per-request limits', [
        'Each API request accepts up to 50 addresses in to, cc, and bcc combined. For larger lists, loop in your application or use a queue that calls the API once per recipient.',
        'Credits deduct per recipient. Suppression lists automatically skip hard-bounced addresses.',
      ]),
      prose('pattern', 'Bulk pattern', [
        'Push recipients into your job queue. Each worker sends one message (or a small batch under the limit). Record message IDs so you can reconcile delivery in Email logs.',
      ]),
      links('next', 'Next steps', [
        { href: '/docs/send-first-email', label: 'Send API' },
        { href: '/docs/errors', label: 'Rate limits' },
      ]),
    ],
  },

  'testing-overview': {
    title: 'Testing overview',
    description: 'Capture mail locally before enabling live sending.',
    sections: [
      prose('sandbox', 'Sandbox inbox', [
        'Each workspace gets a sandbox inbox. Point your app at SMTP port 587 with the credentials shown in Dashboard → SMTP → Test.',
        'Messages appear in the dashboard instantly — no credits consumed, no external delivery.',
      ]),
      prose('api-test', 'Test via the HTTP API', [
        'Create a test API key (`mailvoidr_test_…`) under Dashboard → API keys → Test. POST to the same `/api/v1/mail/send` endpoint — mail lands in your sandbox inbox instead of being delivered.',
        'No verified domain is required when using a test key. Use this path in CI pipelines where SMTP is unavailable.',
      ]),
      prose('checks', 'What you can inspect', [
        'Full HTML and text bodies, headers, and raw source.',
        'Spam scoring and render previews on captured mail.',
        'Use this path in CI before flipping live sending on.',
      ]),
      links('next', 'Next steps', [
        { href: '/docs/temporary-inboxes', label: 'Virtual inboxes for CI' },
        { href: '/docs/spam-checker', label: 'Spam checker' },
        { href: '/docs/authentication', label: 'Test API keys' },
        { href: '/docs/quickstart', label: 'Switch to live sending' },
      ]),
    ],
  },

  'temporary-inboxes': {
    title: 'Temporary inboxes',
    description: 'Disposable virtual email addresses with TTL and optional forwarding.',
    sections: [
      prose('intro', 'Virtual emails', [
        'Create addresses under Dashboard → Virtual emails. Each inbox can expire after a TTL or accept mail until you delete it.',
        'Optional forwarding sends a copy to a real address — useful when a test needs both capture and notification.',
      ]),
      endpoints('api', 'API routes', [
        { method: 'GET', path: '/api/v1/virtual-emails', description: 'List virtual emails' },
        { method: 'POST', path: '/api/v1/virtual-emails', description: 'Create a virtual email' },
        { method: 'GET', path: '/api/v1/virtual-emails/{id}/messages', description: 'List received messages' },
      ], 'These are dashboard routes: they need a JWT from `POST /api/v1/auth/login`, not an API key.'),
      links('next', 'Next steps', [
        { href: '/docs/testing-overview', label: 'Sandbox vs virtual inboxes' },
        { href: '/docs/quickstart', label: 'Live sending' },
      ]),
    ],
  },

  'spam-checker': {
    title: 'Spam checker',
    description: 'Run spam and render checks on captured sandbox mail.',
    sections: [
      prose('intro', 'When to use it', [
        'After your app delivers mail to the sandbox inbox, open a message in the dashboard to view spam score breakdown.',
        'Rules cover DKIM alignment, HTML ratio, unsubscribe headers, and common spam triggers — fix issues before you send to customers.',
      ]),
      prose('workflow', 'Workflow', [
        '1. Point staging at SMTP :587.',
        '2. Trigger the email from your app or test suite.',
        '3. Open the message in Dashboard → Sandbox and review the spam report.',
      ]),
      links('next', 'Next steps', [
        { href: '/docs/testing-overview', label: 'Testing overview' },
        { href: '/docs/verify-domain', label: 'Verify production domain' },
      ]),
    ],
  },

  'verify-domain': {
    title: 'Verify a domain',
    description: 'Add three DNS records to prove ownership and set up SPF and DKIM, then verify from the dashboard.',
    sections: [
      prose('steps', 'Steps', [
        '1. Dashboard → Domains → Add domain (e.g. mail.yourdomain.com).',
        '2. Copy the ownership TXT, DKIM CNAME and SPF TXT records into your DNS provider.',
        '3. Wait for propagation, then click Verify.',
        '4. Send from any address on that domain once status is verified.',
      ]),
      table('dns', 'Example records', ['Type', 'Host', 'Value'], [
        ['TXT', '`_mailvoidr-verify`', '`mailvoidr-verification=YOUR_TOKEN`'],
        ['CNAME', '`mail._domainkey`', '`mail._domainkey.mailvoidr.com`'],
        ['TXT', '`@`', '`v=spf1 include:spf.mailvoidr.com ~all`'],
      ], 'Copy the exact values from Dashboard → Domains: the ownership token is unique to your domain. If you already have an SPF record, add `include:spf.mailvoidr.com` to it instead of creating a second one.'),
      links('next', 'Next steps', [
        { href: '/docs/spf-dkim-dmarc', label: 'SPF, DKIM, DMARC explained' },
        { href: '/docs/send-first-email', label: 'Send from the domain' },
      ]),
    ],
  },

  'spf-dkim-dmarc': {
    title: 'SPF, DKIM, DMARC',
    description: 'How authentication records protect your domain reputation.',
    sections: [
      prose('spf', 'SPF', [
        'SPF tells receiving servers which IPs may send mail for your domain. Mailvoidr publishes the include target you add as a TXT record.',
      ]),
      prose('dkim', 'DKIM', [
        'DKIM signs each message with a private key. Recipients verify the signature using the public key in your DNS CNAME. Mailvoidr rotates signing keys per verified domain.',
      ]),
      prose('dmarc', 'DMARC', [
        'DMARC builds on SPF and DKIM. Start with `p=none` to collect reports, then tighten to quarantine or reject once alignment is stable.',
      ]),
      links('next', 'Next steps', [
        { href: '/docs/verify-domain', label: 'Verify your domain' },
        { href: '/docs/errors', label: 'Fix auth failures' },
      ]),
    ],
  },

  subdomains: {
    title: 'Subdomains',
    description: 'Sending from mail.example.com vs example.com.',
    sections: [
      prose('intro', 'Best practice', [
        'Verify the exact subdomain you send from — e.g. notifications.acme.com — rather than only the apex domain.',
        'Each verified domain gets its own SPF and DKIM records. You can verify multiple subdomains in one workspace.',
      ]),
      prose('from', 'From addresses', [
        'The from field must use an address on a verified domain. Subdomains do not inherit verification from the parent unless you verify them separately.',
      ]),
      links('next', 'Next steps', [
        { href: '/docs/verify-domain', label: 'Add a domain' },
        { href: '/docs/send-first-email', label: 'Send API' },
      ]),
    ],
  },

  'api-reference': {
    title: 'API reference',
    description: 'Key HTTP routes grouped by area.',
    sections: [
      prose('base', 'Base URL', [
        `Production: ${SEND_URL.replace('/mail/send', '')}`,
        'Dashboard routes require `Authorization: Bearer {jwt}`. Mail routes use API keys.',
      ]),
      table('auth-summary', 'Authentication by route group', ['Route group', 'Auth', 'Notes'], [
        ['POST /api/v1/mail/send', 'API key', 'Live (`send.write`) or test (`sandbox.send`) key'],
        ['GET /api/v1/mail/sends/{id}', 'API key', 'Live key with `send.write` scope'],
        ['POST /api/v1/mail/audiences', 'API key', 'Live key with `audiences.write` scope, also for subscribers'],
        ['POST /api/v1/mail/campaigns', 'API key', 'Live key with `campaigns.write` scope'],
        ['Dashboard routes below', 'JWT', 'Obtained from `POST /api/v1/auth/login`'],
      ]),
      endpoints('send', 'Mail (API key)', [
        { method: 'POST', path: '/api/v1/mail/send', description: 'Queue or capture a message' },
        { method: 'GET', path: '/api/v1/mail/sends/{id}', description: 'Get send status and timestamps' },
        { method: 'POST', path: '/api/v1/mail/audiences', description: 'Create an audience' },
        { method: 'POST', path: '/api/v1/mail/audiences/{audience}/subscribers', description: 'Add a subscriber' },
        { method: 'POST', path: '/api/v1/mail/campaigns', description: 'Create a draft campaign' },
      ]),
      endpoints('workspace', 'Workspace (JWT)', [
        { method: 'GET', path: '/api/v1/workspaces', description: 'List workspaces' },
        { method: 'GET', path: '/api/v1/domains', description: 'List domains' },
        { method: 'POST', path: '/api/v1/domains', description: 'Add a domain' },
        { method: 'GET', path: '/api/v1/api-keys', description: 'List API keys' },
        { method: 'POST', path: '/api/v1/api-keys', description: 'Create an API key' },
        { method: 'GET', path: '/api/v1/templates', description: 'List templates' },
        { method: 'POST', path: '/api/v1/templates/{id}/preview', description: 'Preview a template' },
        { method: 'GET', path: '/api/v1/sends', description: 'List sends' },
        { method: 'GET', path: '/api/v1/webhooks', description: 'List webhooks' },
        { method: 'POST', path: '/api/v1/webhooks', description: 'Add a webhook' },
        { method: 'GET', path: '/api/v1/analytics/overview', description: 'Get the analytics overview' },
        { method: 'GET', path: '/api/v1/virtual-emails', description: 'List virtual emails' },
        { method: 'GET', path: '/api/v1/sandbox/messages', description: 'List sandbox messages' },
        { method: 'GET', path: '/api/v1/smtp-credentials', description: 'List SMTP credentials' },
      ]),
      links('next', 'Next steps', [
        { href: '/docs/send-first-email', label: 'Send API parameters' },
        { href: '/docs/authentication', label: 'Authentication' },
        { href: '/docs/errors', label: 'Errors and rate limits' },
      ]),
    ],
  },

  smtp: {
    title: 'SMTP',
    description: 'Send through the same relay as the HTTP API using workspace credentials.',
    sections: [
      prose('intro', 'Credentials', [
        'Create a live SMTP username and password in Dashboard → SMTP. Each workspace has its own, shared by its team, and everything sent with them counts toward that workspace. Use port 2525 with STARTTLS. Do not use SSL/TLS on connect.',
        'Sandbox capture uses port 587 — do not point production traffic there.',
      ]),
      code('swaks', 'Quick test with swaks', 'bash', `swaks --to you@example.com \\
  --from hello@mail.yourdomain.com \\
  --server app.mailvoidr.com:2525 \\
  --tls \\
  --auth-user YOUR_LIVE_SMTP_USER \\
  --auth-password YOUR_LIVE_SMTP_PASSWORD`),
      links('next', 'Next steps', [
        { href: '/docs/verify-domain', label: 'Verify a domain first' },
        { href: '/docs/send-first-email', label: 'REST API alternative' },
        { href: '/docs/webhooks', label: 'Delivery webhooks' },
      ]),
    ],
  },

  webhooks: {
    title: 'Webhooks',
    description: 'Signed POST callbacks for send and engagement events.',
    sections: [
      prose('intro', 'Register an endpoint', [
        'Dashboard → Webhooks → Add endpoint. Choose events or subscribe to all with the * wildcard.',
        'The URL must start with https:// and be reachable from the public internet. Redirects are not followed, so use the final address.',
        'Mailvoidr signs each delivery with HMAC-SHA256. Failed deliveries can be replayed from the UI.',
      ]),
      table('headers', 'Delivery headers', ['Header', 'Description'], [
        ['Mailvoidr-Signature', 't={unix_ts},v1={hex_hmac} — verify before processing'],
        ['Mailvoidr-Event', 'Event type, e.g. email.delivered'],
        ['Mailvoidr-Delivery-Id', 'Unique delivery ID for idempotency'],
        ['Content-Type', '`application/json`'],
      ]),
      code('events', 'Event types', 'text', `email.queued
email.sent
email.delivered
email.opened
email.clicked
email.bounced
email.deferred
email.failed
email.complained
subscriber.pending
subscriber.created
subscriber.confirmed
subscriber.unsubscribed
subscriber.complained
campaign.scheduled
campaign.in_review
campaign.sending
campaign.sent
campaign.paused
campaign.auto_paused
campaign.cancelled
campaign.unsubscribed`),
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
  },

  errors: {
    title: 'Errors & rate limits',
    description: 'HTTP status codes and common failure responses.',
    sections: [
      table('codes', 'HTTP status codes', ['Status', 'Meaning', 'Action'], [
        ['202', 'Send accepted and queued', 'Store id for status lookups and webhooks'],
        ['401', 'Missing or invalid API key / JWT', 'Check Authorization header and key prefix'],
        ['402', 'Plan email limit reached', 'Upgrade plan or wait for quota reset'],
        ['403', 'Live sending disabled, wrong key type or missing scope', 'Read the error message, then enable live sending or use a key with the right scope'],
        ['409', 'Idempotency-Key still in use', 'Wait for the first request to finish, then retry'],
        ['422', 'Validation error', 'Inspect the errors object for field details'],
        ['429', 'Rate limit exceeded', 'Back off and retry with exponential delay'],
      ]),
      code('example', 'Validation error', 'json', JSON.stringify(DOCS_SEND_ERROR_SAMPLE, null, 2)),
      table('limits', 'Rate limits', ['Key type', 'Limit', 'Window'], [
        ['Live API key', 'Set by your plan', 'Per minute per account'],
        ['Test API key', '300 requests', 'Per minute per account'],
        ['Newsletter API', '60 requests', 'Per minute'],
      ], 'Contact support if you need higher throughput on a dedicated deployment.'),
      links('next', 'Next steps', [
        { href: '/docs/verify-domain', label: 'Fix domain errors' },
        { href: '/docs/authentication', label: 'Rotate compromised keys' },
      ]),
    ],
  },

  sdks: {
    title: 'SDKs',
    description: 'Official client libraries for common runtimes.',
    sections: [
      prose('intro', 'Official SDKs', [
        'SDKs wrap `POST /api/v1/mail/send` with typed request/response objects, automatic retries on transient failures, and environment-aware defaults.',
        'All SDKs read `MAILVOIDR_API_KEY` from the environment. Live and test keys use the same client — routing is determined by the key prefix.',
      ]),
      table('packages', 'Available packages', ['Runtime', 'Package', 'Install'], [
        ['Node.js', '@mailvoidr/node', 'npm install @mailvoidr/node'],
        ['NestJS', '@mailvoidr/nestjs', 'npm install @mailvoidr/nestjs'],
        ['Laravel', 'mailvoidr/laravel', 'composer require mailvoidr/laravel'],
        ['Spring Boot', 'com.mailvoidr:springboot', 'See GitHub for Maven coordinates'],
      ]),
      code('node', 'Node.js', 'typescript', `import { MailvoidrClient } from '@mailvoidr/node';

const mailvoidr = new MailvoidrClient(process.env.MAILVOIDR_API_KEY!);

const { id, status } = await mailvoidr.send({
  to: ['riya@example.com'],
  subject: 'Welcome to Acme',
  html: '<h1>Hey Riya</h1>',
  track_opens: true,
});`),
      code('laravel', 'Laravel', 'php', `// .env
MAIL_MAILER=mailvoidr
MAILVOIDR_API_KEY=mailvoidr_live_your_key_here

// Anywhere in your app
Mail::to('riya@example.com')->send(new WelcomeMail());`,
        'The Laravel mail transport sends via the HTTP API. Swap to a test key in phpunit.xml to capture mail in sandbox.',
      ),
      links('next', 'Next steps', [
        { href: '/docs/quickstart', label: 'Quickstart without an SDK' },
        { href: '/docs/send-first-email', label: 'Raw API parameters' },
        { href: '/docs/testing-overview', label: 'Test keys in CI' },
      ]),
    ],
  },
};

function titleFromSlug(slug: string): string {
  return slug.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

export function getDocsPage(slug: string): DocsPage {
  const page = slug === 'ai-agents' && MCP_ENABLED ? AI_AGENTS_PAGE : DOCS_PAGES[slug];
  if (page) {
    return page;
  }

  return {
    title: titleFromSlug(slug),
    description: `Documentation for ${titleFromSlug(slug).toLowerCase()}.`,
    sections: [
      prose('intro', 'Coming soon', [
        'This page is not written yet. Check the quickstart and API reference for what is available today.',
      ]),
      links('next', 'Start here', DEFAULT_NEXT),
    ],
  };
}

export function getDocsToc(slug: string): DocsTocItem[] {
  return getDocsPage(slug).sections.map((section) => ({
    id: section.id,
    title: section.title,
  }));
}
