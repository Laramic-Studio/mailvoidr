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
