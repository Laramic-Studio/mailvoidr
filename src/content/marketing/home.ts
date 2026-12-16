export const FREE_SENDS_PER_MONTH = "3,000";

export function mailSendUrl(): string {
  const base = import.meta.env.VITE_API_URL ?? 'https://api.mailvoidr.com/api/v1';
  const origin = base.replace(/\/api\/v1\/?$/, '');
  return `${origin}/api/v1/mail/send`;
}

export const HOME_HERO = {
  eyebrow: {
    label: 'New',
    text: 'Open and click tracking for HTML sends',
    href: '/features',
  },
  title: 'Email infrastructure',
  titleMuted: 'for developers who ship.',
  subtitle:
    'Send transactional mail from a REST API or SMTP relay, test in a sandbox inbox, and trace every delivery — webhooks, logs, and analytics in one dashboard.',
  bullets: ['No credit card', `${FREE_SENDS_PER_MONTH} sends free every month`, 'API keys in under a minute'],
};

/** Homepage hero: text on the left, the whole product in one diagram on the right. */
export const FLOW_HERO = {
  eyebrow: 'Email API · Sandbox · MCP',
  title: 'Send, test and track every email your app sends',
  subtitle:
    'Send over a REST API or SMTP. Catch test mail in a sandbox inbox with a spam check before it reaches anyone, then follow every live email to the inbox with logs and webhooks. Or just ask your AI assistant, through MCP.',
  primaryCta: 'Start sending free',
  secondaryCta: 'Read the docs',
  note: `${FREE_SENDS_PER_MONTH} emails free every month. No card required.`,
  diagram: {
    label:
      'One email sent through the MailVoidr API: with a test key it is caught in the sandbox and spam-checked, with a live key it is queued, sent, delivered and opened, and a webhook reports it. An AI assistant connected over MCP answers questions about it.',
    request: {
      title: 'POST /v1/mail/send',
      status: '202 Accepted',
      rows: [
        ['From', 'orders@yourapp.com'],
        ['To', 'ada@example.com'],
        ['Subject', 'Order #4821 confirmed'],
        ['Via', 'REST API or SMTP'],
      ],
    },
    sandbox: {
      key: 'Test key',
      title: 'Sandbox',
      score: 1.2,
      rows: [
        ['SPF', 'Pass'],
        ['DKIM', 'Pass'],
        ['Text part', 'Included'],
      ],
      note: 'Caught here. Nothing reached a real inbox.',
    },
    live: {
      key: 'Live key',
      title: 'Delivery',
      timeline: [
        ['09:41:02', 'Queued', ''],
        ['09:41:03', 'Sent', ''],
        ['09:41:04', 'Delivered', '250 OK'],
        ['09:58:10', 'Opened', ''],
      ],
      webhook: 'email.delivered',
    },
    agent: {
      title: 'AI assistant · MCP',
      ask: 'Did the order email reach Ada?',
      tool: 'get_email_send_status',
      answer: 'Yes. Delivered at 09:41 and opened at 09:58.',
      placeholder: 'Ask about this email',
      suggestions: ['Was it opened?', 'Spam score?', 'Did the webhook fire?', 'Any bounces?'],
      /** Preview answers about the example email. First match wins; focus lights that part of the diagram. */
      replies: [
        { match: ['bounce', 'fail', 'error', 'reject'], tool: 'get_email_send', focus: 'delivered', text: 'No bounces. It was delivered on the first try, and the receiving server replied 250 OK.' },
        { match: ['open', 'read', 'seen', 'view'], tool: 'get_email_send', focus: 'opened', text: 'Yes. Ada opened it at 09:58, 17 minutes after it was delivered.' },
        { match: ['spam', 'score', 'junk'], tool: 'get_sandbox_message', focus: 'score', text: 'It scored 1.2 out of 10 in the sandbox. Lower is better, so it passed.' },
        { match: ['spf', 'dkim', 'dns', 'domain', 'auth', 'sign', 'verif'], tool: 'list_domains', focus: 'checks', text: 'SPF and DKIM both passed for yourapp.com, so inboxes can tell it really came from you.' },
        { match: ['webhook', 'hook', 'notif', 'callback', 'endpoint'], tool: 'list_webhook_deliveries', focus: 'webhook', text: 'Yes. email.delivered went to your endpoint and it answered 200.' },
        { match: ['test', 'sandbox', 'catch'], tool: 'get_sandbox_message', focus: 'sandbox', text: 'The test copy was caught in the sandbox, so nobody received it. Spam score 1.2, SPF and DKIM passed.' },
        { match: ['deliver', 'arriv', 'reach', 'land', 'status', 'receiv', 'inbox', 'get there', 'sent'], tool: 'get_email_send_status', focus: 'delivered', text: 'Yes. Delivered at 09:41:04, one second after it was sent.' },
        { match: ['send', 'resend', 'again', 'another'], tool: 'send_email', focus: 'request', text: 'I can send it again. With real sending allowed, I show you the email first and send it once you say so.' },
        { match: ['mcp', 'claude', 'cursor', 'codex', 'assistant', 'agent', 'ai'], tool: undefined, focus: null, text: 'Claude, ChatGPT, Cursor or any MCP client can connect to MailVoidr and check delivery like this. See the AI agents docs to set it up.' },
        { match: ['hi', 'hello', 'hey', 'thanks', 'thank'], tool: undefined, focus: null, text: 'Hi. Ask me about this email: delivery, opens, the spam score or the webhook.' },
      ],
      fallback: { match: [], tool: undefined, focus: null, text: 'This preview only knows the example email. Try asking if it was delivered, opened, or how it scored in the sandbox.' },
    },
  },
} as const;

export const HOME_TRUST_INTRO = 'Built for how you already send.';

export const HOME_TRUST_SUB = 'REST, SMTP, and sandbox — same workspace.';

export const HOME_QUOTE = {
  text: 'If I were building email for software teams, this is the workspace I would ship.',
  attribution: 'How it should feel — Mailvoidr',
} as const;

export const HOME_SEND_FEATURES = [
  {
    title: 'Transactional mail that lands.',
    desc: 'Receipts, invites, password resets — from one place.',
  },
  {
    title: 'Send as your brand.',
    desc: 'Your domain, authenticated. People know it\'s you.',
  },
  {
    title: 'See every delivery.',
    desc: 'Opened, clicked, bounced — no guessing.',
  },
  {
    title: 'Try it before it goes live.',
    desc: 'A sandbox inbox the whole team can use.',
  },
] as const;

export const HOME_METRICS = [
  [`${FREE_SENDS_PER_MONTH}`, 'free sends / month'],
  ['REST + SMTP', 'two ways to send'],
  ['202', 'async accept on API send'],
  ['Real-time', 'logs & webhooks'],
] as const;

export const HOME_BENTO = {
  send: {
    title: 'It leaves the queue.',
    desc: 'API or SMTP. Credits, suppression, and bounce parsing already there.',
  },
  testing: {
    title: 'Break it in private.',
    desc: 'Catch test mail in a sandbox inbox. Spam and HTML checks before anyone else sees it.',
  },
  inboxes: {
    title: 'Fake addresses. Real mail.',
    desc: 'Disposable inboxes with TTL and forwarding for QA.',
  },
  analytics: {
    title: 'What happened, by domain.',
    desc: 'Volume, opens, clicks, deliverability — one place.',
  },
} as const;

export const HOME_PLATFORM = [
  { title: 'SPF / DKIM / DMARC', desc: 'DNS records generated for every verified domain.' },
  { title: 'Webhooks', desc: 'Signed payloads with delivery history and replay.' },
  { title: 'Scoped API keys', desc: 'Per-environment keys you can revoke instantly.' },
  { title: 'Team workspaces', desc: 'Invite developers, share domains and templates.' },
] as const;

export const HOME_REVIEWS_HEADING = {
  kicker: 'Community',
  title: 'Developers ship on it. Founders, too.',
  subtitle: 'Sandbox, SMTP, and webhooks in one workspace — not three tools glued together.',
} as const;

export const HOME_REVIEWS = [
  {
    quote:
      'We replaced three tools with Mailvoidr. Sandbox capture alone saved our QA team hours every sprint.',
    name: 'Riya Mehta',
    role: 'Staff engineer',
    company: 'Fronstac',
  },
  {
    quote:
      'The API is boring in the best way — predictable responses, clear webhooks, and logs that actually help debug bounces.',
    name: 'Marcus Chen',
    role: 'Backend lead',
    company: 'Stepra',
  },
  {
    quote:
      'Virtual inboxes in CI mean we never leak test mail to real users. TTL expiry is exactly what we needed.',
    name: 'Sara Okonkwo',
    role: 'Platform engineer',
    company: 'Relay',
  },
  {
    quote:
      'Spam scoring on captured mail caught a broken template before we shipped. That paid for the plan on day one.',
    name: 'Tomás Álvarez',
    role: 'DevOps',
    company: 'Stackform',
  },
  {
    quote:
      'SMTP relay plus REST — our legacy services use one, new microservices use the other. Same dashboard for both.',
    name: 'Elena Park',
    role: 'CTO',
    company: 'Parcel',
  },
  {
    quote:
      'Onboarding took twelve minutes: domain verified, first send queued, webhook firing. No sales call, no ticket queue.',
    name: 'James Okafor',
    role: 'Founding engineer',
    company: 'Ledgerly',
  },
] as const;

/** Demo chart for the marketing bento — illustrative, not live data. */
export const HOME_CHART_PREVIEW = Array.from({ length: 14 }, (_, index) => ({
  date: `Day ${index + 1}`,
  sent: 40 + Math.round(Math.sin(index / 2) * 12) + index * 2,
}));

export type CodeSampleId =
  | 'send_curl'
  | 'send_node'
  | 'send_python'
  | 'send_go'
  | 'send_php';

export const CODE_SAMPLE_LANGS: { id: CodeSampleId; label: string; language: string }[] = [
  { id: 'send_node', label: 'Node.js', language: 'typescript' },
  { id: 'send_python', label: 'Python', language: 'python' },
  { id: 'send_go', label: 'Go', language: 'go' },
  { id: 'send_php', label: 'Laravel', language: 'php' },
  { id: 'send_curl', label: 'cURL', language: 'bash' },
];

export function buildCodeSamples(sendUrl: string): Record<CodeSampleId, string> {
  return {
    send_curl: `curl ${sendUrl} \\
  -X POST \\
  -H "Authorization: Bearer $MAILVOIDR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from": "hello@mail.yourdomain.com",
    "to": ["riya@example.com"],
    "subject": "Welcome to Acme",
    "html": "<h1>Hey Riya</h1><p>Glad you are here.</p>",
    "track_opens": true,
    "track_clicks": true
  }'`,
    send_node: `const response = await fetch("${sendUrl}", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.MAILVOIDR_API_KEY}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    from: "hello@mail.yourdomain.com",
    to: ["riya@example.com"],
    subject: "Welcome to Acme",
    html: "<h1>Hey Riya</h1><p>Glad you are here.</p>",
    track_opens: true,
    track_clicks: true,
  }),
});

const { id, status, message_id } = await response.json();
// → 202 Accepted · status=queued`,
    send_python: `import os
import requests

response = requests.post(
    "${sendUrl}",
    headers={
        "Authorization": f"Bearer {os.environ['MAILVOIDR_API_KEY']}",
        "Content-Type": "application/json",
    },
    json={
        "from": "hello@mail.yourdomain.com",
        "to": ["riya@example.com"],
        "subject": "Welcome to Acme",
        "html": "<h1>Hey Riya</h1><p>Glad you are here.</p>",
        "track_opens": True,
        "track_clicks": True,
    },
    timeout=30,
)

data = response.json()
# → 202 Accepted · status=queued`,
    send_php: `use Illuminate\\Support\\Facades\\Http;

$response = Http::withToken(env('MAILVOIDR_API_KEY'))
    ->acceptJson()
    ->post('${sendUrl}', [
        'from' => 'hello@mail.yourdomain.com',
        'to' => ['riya@example.com'],
        'subject' => 'Welcome to Acme',
        'html' => '<h1>Hey Riya</h1><p>Glad you are here.</p>',
        'track_opens' => true,
        'track_clicks' => true,
    ]);

$data = $response->json();
// → 202 Accepted · status=queued`,
    send_go: `package main

import (
    "bytes"
    "encoding/json"
    "net/http"
    "os"
)

func main() {
    body, _ := json.Marshal(map[string]any{
        "from":    "hello@mail.yourdomain.com",
        "to":      []string{"riya@example.com"},
        "subject": "Welcome to Acme",
        "html":    "<h1>Hey Riya</h1><p>Glad you are here.</p>",
    })

    req, _ := http.NewRequest(http.MethodPost, "${sendUrl}", bytes.NewReader(body))
    req.Header.Set("Authorization", "Bearer "+os.Getenv("MAILVOIDR_API_KEY"))
    req.Header.Set("Content-Type", "application/json")

    resp, _ := http.DefaultClient.Do(req)
    defer resp.Body.Close()
    // → 202 Accepted · status=queued
}`,
  };
}
