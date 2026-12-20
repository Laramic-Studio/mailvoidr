import type { ComponentType, SVGProps } from "react";
import {
  Bash,
  BunJs,
  CSharp,
  Deno,
  Django,
  Elixir,
  ExpressJsLight,
  FastAPI,
  FlaskLight,
  Flutter,
  Go,
  Java,
  Kotlin,
  Laravel,
  NestJS,
  NextJs,
  NodeJs,
  NuxtJs,
  PHP,
  Python,
  Rails,
  Ruby,
  RustLight,
  Spring,
  Supabase,
  Swift,
} from "developer-icons";

export type Key = {
  id: string;
  label: string;
  Logo: ComponentType<SVGProps<SVGSVGElement>>;
  line: string;
  /** Mostly-black logos sit on a light cap so they stay visible. */
  light?: boolean;
};

const P = `".../mail/send"`;

/** Every stack on the keyboard, with the line of code that sends an email from it. */
export const KEYS: Key[] = [
  { id: "node", label: "Node.js", Logo: NodeJs, line: `await fetch(${P}, { method: "POST", headers, body })`, },
  { id: "python", label: "Python", Logo: Python, line: `requests.post(${P}, headers=auth, json=email)`, },
  { id: "go", label: "Go", Logo: Go, line: `req, _ := http.NewRequest("POST", ${P}, body)`, },
  { id: "laravel", label: "Laravel", Logo: Laravel, line: `Http::withToken($key)->post(${P}, $email)`, },
  { id: "php", label: "PHP", Logo: PHP, line: `curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($email))`, },
  { id: "ruby", label: "Ruby", Logo: Ruby, line: `Net::HTTP.post(URI(${P}), email.to_json, headers)`, },
  { id: "rails", label: "Rails", Logo: Rails, line: `Faraday.post(${P}, email.to_json, headers)`, },
  { id: "django", label: "Django", Logo: Django, line: `requests.post(${P}, headers=auth, json=email)`, },
  { id: "fastapi", label: "FastAPI", Logo: FastAPI, line: `await httpx.AsyncClient().post(${P}, json=email)`, },
  { id: "next", label: "Next.js", Logo: NextJs, light: true, line: `"use server"; await fetch(${P}, { method: "POST", body })`, },
  { id: "express", label: "Express", Logo: ExpressJsLight, line: `await axios.post(${P}, email, { headers })`, },
  { id: "bun", label: "Bun", Logo: BunJs, line: `await fetch(${P}, { method: "POST", headers, body })`, },
  { id: "deno", label: "Deno", Logo: Deno, light: true, line: `await fetch(${P}, { method: "POST", headers, body })`, },
  { id: "java", label: "Java", Logo: Java, line: `HttpClient.newHttpClient().send(request, ofString())`, },
  { id: "kotlin", label: "Kotlin", Logo: Kotlin, line: `client.post(${P}) { bearerAuth(key); setBody(email) }`, },
  { id: "swift", label: "Swift", Logo: Swift, line: `try await URLSession.shared.data(for: request)`, },
  { id: "flutter", label: "Flutter", Logo: Flutter, line: `await http.post(Uri.parse(${P}), body: jsonEncode(email))`, },
  { id: "csharp", label: "C#", Logo: CSharp, line: `await http.PostAsJsonAsync(${P}, email)`, },
  { id: "rust", label: "Rust", Logo: RustLight, line: `client.post(${P}).bearer_auth(key).json(&email).send().await?`, },
  { id: "elixir", label: "Elixir", Logo: Elixir, line: `Req.post!(${P}, auth: {:bearer, key}, json: email)`, },
  { id: "curl", label: "cURL", Logo: Bash, line: `curl -X POST ${P.slice(1, -1)} -H "Authorization: Bearer $KEY" -d @email.json`, },
  { id: "spring", label: "Spring", Logo: Spring, line: `restClient.post().uri(${P}).body(email).retrieve()`, },
  { id: "nest", label: "NestJS", Logo: NestJS, line: `this.http.post(${P}, email, { headers })`, },
  { id: "flask", label: "Flask", Logo: FlaskLight, line: `requests.post(${P}, headers=auth, json=email)`, },
  { id: "nuxt", label: "Nuxt", Logo: NuxtJs, line: `await $fetch(${P}, { method: "POST", body: email })`, },
  { id: "supabase", label: "Supabase Edge Functions", Logo: Supabase, line: `await fetch(${P}, { method: "POST", headers, body })`, },
];

export const BY_ID = Object.fromEntries(KEYS.map((k) => [k.id, k]));
