/**
 * v3 marketing content.
 *
 * MCP is not built yet. Everything under "MCP" below is the planned surface and doubles as the
 * spec. Tools use the key scopes already in server/config/mailvoidr.php. check_domain and list_templates
 * still need API-key routes (domains and templates are dashboard-login only today). Do not point "/" at v3
 * until the server at MCP_URL is live.
 */

/** Change to "" when v3 replaces the current site. */
export const V3_BASE = "/v3";
export const v3 = (path: string) => (path === "/" ? V3_BASE || "/" : `${V3_BASE}${path}`);

export const MCP_URL = "https://mcp.mailvoidr.com";

export type ClientId = "claude" | "cursor" | "codex" | "vscode";

export const CLIENTS: { id: ClientId; name: string; where: string; lang: string; code: string; short: string }[] = [
  {
    id: "claude",
    name: "Claude Code",
    where: "Run in your terminal",
    lang: "bash",
    short: `claude mcp add --transport http mailvoidr ${MCP_URL}`,
    code: `claude mcp add --transport http mailvoidr \\\n  ${MCP_URL}`,
  },
  {
    id: "cursor",
    name: "Cursor",
    where: "Save as .cursor/mcp.json",
    lang: "json",
    short: `{ "mcpServers": { "mailvoidr": { "url": "${MCP_URL}" } } }`,
    code: JSON.stringify({ mcpServers: { mailvoidr: { url: MCP_URL } } }, null, 2),
  },
  {
    id: "codex",
    name: "Codex",
    where: "Run in your terminal",
    lang: "bash",
    short: `codex mcp add mailvoidr --url ${MCP_URL}`,
    code: `codex mcp add mailvoidr \\\n  --url ${MCP_URL}`,
  },
  {
    id: "vscode",
    name: "VS Code",
    where: "Save as .vscode/mcp.json",
    lang: "json",
    short: `{ "servers": { "mailvoidr": { "type": "http", "url": "${MCP_URL}" } } }`,
    code: JSON.stringify({ servers: { mailvoidr: { type: "http", url: MCP_URL } } }, null, 2),
  },
];

export interface McpTool {
  name: string;
  does: string;
  key: "test" | "live";
  scope: string;
  ask: string;
  input: string;
  output: string;
}

/** Scopes match server/config/mailvoidr.php. */
export const MCP_TOOLS: McpTool[] = [
  {
    name: "send_test_email",
    does: "Sends to your sandbox inbox. It never reaches a real person.",
    key: "test",
    scope: "sandbox.send",
    ask: "Send yourself the welcome email so I can see it",
    input: `{\n  "from": "hello@acme.dev",\n  "to": ["riya@example.com"],\n  "subject": "Welcome to Acme",\n  "html": "<h1>Hey Riya</h1>…"\n}`,
    output: `{\n  "status": "captured",\n  "id": "9f1c…"\n}`,
  },
  {
    name: "read_sandbox",
    does: "Opens captured mail with its spam score and HTML support check.",
    key: "test",
    scope: "sandbox.messages.read",
    ask: "Will that email look broken in Outlook?",
    input: `{\n  "message_id": "9f1c…"\n}`,
    output: `{\n  "subject": "Welcome to Acme",\n  "spam_score": 0.4,\n  "html_support_score": 98,\n  "html_issues_count": 1\n}`,
  },
  {
    name: "clear_sandbox",
    does: "Empties the sandbox inbox before a fresh test run.",
    key: "test",
    scope: "sandbox.messages.write",
    ask: "Clear the test inbox and run the signup flow again",
    input: `{}`,
    output: `{\n  "cleared": true\n}`,
  },
  {
    name: "check_domain",
    does: "Lists your sending domains and which DNS records are still missing.",
    key: "live",
    scope: "domains.read",
    ask: "Is my domain ready to send?",
    input: `{\n  "domain": "acme.dev"\n}`,
    output: `{\n  "ownership": "verified",\n  "dkim": "verified",\n  "spf": "missing"\n}`,
  },
  {
    name: "send_email",
    does: "Queues real mail from a verified domain.",
    key: "live",
    scope: "send.write",
    ask: "Looks good. Switch signup over to live",
    input: `{\n  "from": "hello@acme.dev",\n  "to": ["riya@gmail.com"],\n  "template_id": "welcome",\n  "variables": { "name": "Riya" }\n}`,
    output: `{\n  "status": "queued",\n  "id": 1842\n}`,
  },
  {
    name: "get_send",
    does: "Follows one message from queued to delivered or bounced.",
    key: "live",
    scope: "send.write",
    ask: "Did Riya get her receipt?",
    input: `{\n  "id": 1842\n}`,
    output: `{\n  "status": "delivered",\n  "to": ["riya@gmail.com"],\n  "sent_at": "2026-12-04T09:41:07Z"\n}`,
  },
  {
    name: "list_templates",
    does: "Finds the templates in your workspace and the variables they expect.",
    key: "live",
    scope: "templates.read",
    ask: "Use our receipt template for this",
    input: `{}`,
    output: `[\n  { "id": "receipt", "variables": ["name", "total"] },\n  { "id": "welcome", "variables": ["name"] }\n]`,
  },
  {
    name: "add_subscriber",
    does: "Puts someone on a newsletter audience.",
    key: "live",
    scope: "audiences.write",
    ask: "Add a newsletter checkbox to the signup form",
    input: `{\n  "audience": "product-updates",\n  "email": "riya@gmail.com"\n}`,
    output: `{\n  "status": "pending"\n}`,
  },
  {
    name: "create_campaign",
    does: "Creates a newsletter campaign in your workspace.",
    key: "live",
    scope: "campaigns.write",
    ask: "Turn this changelog into a newsletter",
    input: `{\n  "name": "December changelog",\n  "audience": "product-updates",\n  "subject": "What we shipped"\n}`,
    output: `{\n  "status": "draft",\n  "id": "c_31"\n}`,
  },
];

export const PROMPTS: { text: string; tools: string[] }[] = [
  { text: "Send a welcome email when someone signs up", tools: ["send_test_email", "read_sandbox"] },
  { text: "Email a receipt after every Stripe payment", tools: ["list_templates", "send_test_email"] },
  { text: "Add a password reset that actually arrives", tools: ["check_domain", "send_email"] },
  { text: "Find out why Riya never got her invite", tools: ["get_send"] },
  { text: "Check this email before I send it to anyone", tools: ["send_test_email", "read_sandbox"] },
  { text: "Turn my changelog into a newsletter", tools: ["create_campaign"] },
];

export const NAV = [
  { to: "/agents", label: "Agents" },
  { to: "/features", label: "Features" },
  { to: "/pricing", label: "Pricing" },
] as const;

export const FOOTER: { title: string; links: { label: string; to: string; ext?: boolean }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Agents", to: v3("/agents") },
      { label: "Features", to: v3("/features") },
      { label: "Pricing", to: v3("/pricing") },
      { label: "High volume", to: v3("/enterprise") },
      { label: "Status", to: v3("/status") },
    ],
  },
  {
    title: "Build",
    links: [
      { label: "Quickstart", to: "/docs/quickstart" },
      { label: "API reference", to: "/docs/api-reference" },
      { label: "SMTP", to: "/docs/smtp" },
      { label: "Webhooks", to: "/docs/webhooks" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: v3("/about") },
      { label: "Contact", to: v3("/contact") },
      { label: "Terms", to: v3("/terms") },
      { label: "Privacy", to: v3("/privacy") },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "GitHub", to: "https://github.com/mailvoidr", ext: true },
      { label: "X", to: "https://x.com/mailvoidr", ext: true },
    ],
  },
];

export const EVENTS: { id: string; label: string; note: string; tone: "ok" | "wait" | "bad" }[] = [
  { id: "queued", label: "Queued", note: "Accepted by the API or SMTP", tone: "ok" },
  { id: "sent", label: "Sent", note: "Handed to the recipient's mail server", tone: "ok" },
  { id: "delivered", label: "Delivered", note: "Their server said yes", tone: "ok" },
  { id: "opened", label: "Opened", note: "Tracking pixel loaded", tone: "ok" },
  { id: "clicked", label: "Clicked", note: "A wrapped link was followed", tone: "ok" },
  { id: "deferred", label: "Deferred", note: "Their server asked us to try later", tone: "wait" },
  { id: "bounced", label: "Bounced", note: "The address refused it", tone: "bad" },
  { id: "failed", label: "Failed", note: "It could not be sent", tone: "bad" },
  { id: "complained", label: "Complained", note: "Marked as spam", tone: "bad" },
];
