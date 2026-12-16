import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type SVGProps,
} from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { Reveal, SectionLabel } from "./RevealText";
import { prefersReducedMotion } from "./useSmoothScroll";

/*
 * Developer experience: a keyboard whose keys are stacks. Press one and the
 * display strip on the board types out the send call for it.
 */

type Key = {
  id: string;
  label: string;
  Logo: ComponentType<SVGProps<SVGSVGElement>>;
  line: string;
  /** Mostly-black logos sit on a light cap so they stay visible. */
  light?: boolean;
};

const P = `".../mail/send"`;

const KEYS: Key[] = [
  {
    id: "node",
    label: "Node.js",
    Logo: NodeJs,
    line: `await fetch(${P}, { method: "POST", headers, body })`,
  },
  {
    id: "python",
    label: "Python",
    Logo: Python,
    line: `requests.post(${P}, headers=auth, json=email)`,
  },
  {
    id: "go",
    label: "Go",
    Logo: Go,
    line: `req, _ := http.NewRequest("POST", ${P}, body)`,
  },
  {
    id: "laravel",
    label: "Laravel",
    Logo: Laravel,
    line: `Http::withToken($key)->post(${P}, $email)`,
  },
  {
    id: "php",
    label: "PHP",
    Logo: PHP,
    line: `curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($email))`,
  },
  {
    id: "ruby",
    label: "Ruby",
    Logo: Ruby,
    line: `Net::HTTP.post(URI(${P}), email.to_json, headers)`,
  },
  {
    id: "rails",
    label: "Rails",
    Logo: Rails,
    line: `Faraday.post(${P}, email.to_json, headers)`,
  },
  {
    id: "django",
    label: "Django",
    Logo: Django,
    line: `requests.post(${P}, headers=auth, json=email)`,
  },
  {
    id: "fastapi",
    label: "FastAPI",
    Logo: FastAPI,
    line: `await httpx.AsyncClient().post(${P}, json=email)`,
  },
  {
    id: "next",
    label: "Next.js",
    Logo: NextJs,
    light: true,
    line: `"use server"; await fetch(${P}, { method: "POST", body })`,
  },
  {
    id: "express",
    label: "Express",
    Logo: ExpressJsLight,
    line: `await axios.post(${P}, email, { headers })`,
  },
  {
    id: "bun",
    label: "Bun",
    Logo: BunJs,
    line: `await fetch(${P}, { method: "POST", headers, body })`,
  },
  {
    id: "deno",
    label: "Deno",
    Logo: Deno,
    light: true,
    line: `await fetch(${P}, { method: "POST", headers, body })`,
  },
  {
    id: "java",
    label: "Java",
    Logo: Java,
    line: `HttpClient.newHttpClient().send(request, ofString())`,
  },
  {
    id: "kotlin",
    label: "Kotlin",
    Logo: Kotlin,
    line: `client.post(${P}) { bearerAuth(key); setBody(email) }`,
  },
  {
    id: "swift",
    label: "Swift",
    Logo: Swift,
    line: `try await URLSession.shared.data(for: request)`,
  },
  {
    id: "flutter",
    label: "Flutter",
    Logo: Flutter,
    line: `await http.post(Uri.parse(${P}), body: jsonEncode(email))`,
  },
  {
    id: "csharp",
    label: "C#",
    Logo: CSharp,
    line: `await http.PostAsJsonAsync(${P}, email)`,
  },
  {
    id: "rust",
    label: "Rust",
    Logo: RustLight,
    line: `client.post(${P}).bearer_auth(key).json(&email).send().await?`,
  },
  {
    id: "elixir",
    label: "Elixir",
    Logo: Elixir,
    line: `Req.post!(${P}, auth: {:bearer, key}, json: email)`,
  },
  {
    id: "curl",
    label: "cURL",
    Logo: Bash,
    line: `curl -X POST ${P.slice(1, -1)} -H "Authorization: Bearer $KEY" -d @email.json`,
  },
  {
    id: "spring",
    label: "Spring",
    Logo: Spring,
    line: `restClient.post().uri(${P}).body(email).retrieve()`,
  },
  {
    id: "nest",
    label: "NestJS",
    Logo: NestJS,
    line: `this.http.post(${P}, email, { headers })`,
  },
  {
    id: "flask",
    label: "Flask",
    Logo: FlaskLight,
    line: `requests.post(${P}, headers=auth, json=email)`,
  },
  {
    id: "nuxt",
    label: "Nuxt",
    Logo: NuxtJs,
    line: `await $fetch(${P}, { method: "POST", body: email })`,
  },
  {
    id: "supabase",
    label: "Supabase Edge Functions",
    Logo: Supabase,
    line: `await fetch(${P}, { method: "POST", headers, body })`,
  },
];

const BY_ID = Object.fromEntries(KEYS.map((k) => [k.id, k]));

/*
 * Key rows, in key units (a 60% board, 15u wide). A string is a stack key,
 * a number is a blank key of that width. The number row is the display strip.
 */
const ROWS: (number | string)[][] = [
  [
    1.5,
    "node",
    "python",
    "go",
    "laravel",
    "php",
    "ruby",
    "rails",
    "django",
    "fastapi",
    "next",
    1,
    1,
    1.5,
  ],
  [
    1.75,
    "express",
    "bun",
    "deno",
    "java",
    "kotlin",
    "swift",
    "flutter",
    "csharp",
    "rust",
    1,
    1,
    2.25,
  ],
  [
    2.25,
    "elixir",
    "curl",
    "spring",
    "nest",
    "flask",
    "nuxt",
    "supabase",
    1,
    1,
    1,
    2.75,
  ],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
];

const KEY_H = "h-[42px] md:h-[52px]";

function useInView<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen, visible] as const;
}

export function CodeShowcase() {
  const [boardRef, seen, visible] = useInView<HTMLDivElement>(0.3);
  const [active, setActive] = useState("node");
  const [touched, setTouched] = useState(false);
  const [typed, setTyped] = useState(0);
  const key = BY_ID[active];
  const done = typed >= key.line.length;

  // Type the line out, one character at a time.
  useEffect(() => {
    if (!seen) return;
    if (prefersReducedMotion()) {
      setTyped(key.line.length);
      return;
    }
    setTyped(0);
    const t = window.setInterval(() => {
      setTyped((n) => {
        if (n >= key.line.length) {
          window.clearInterval(t);
          return n;
        }
        return n + 1;
      });
    }, 22);
    return () => window.clearInterval(t);
  }, [active, seen, key.line.length]);

  // Until someone presses a key, the board plays itself while it's on screen.
  useEffect(() => {
    if (!visible || touched || prefersReducedMotion()) return;
    const t = window.setInterval(() => {
      setActive(
        (cur) =>
          KEYS[(KEYS.findIndex((k) => k.id === cur) + 1) % KEYS.length].id,
      );
    }, 3400);
    return () => window.clearInterval(t);
  }, [visible, touched]);

  function press(id: string) {
    setTouched(true);
    setActive(id);
  }

  function renderKey(s: Key, shape: string) {
    const on = s.id === active;
    return (
      <button
        key={s.id}
        type="button"
        aria-label={s.label}
        aria-pressed={on}
        title={s.label}
        onClick={() => press(s.id)}
        style={{ flexGrow: 1, flexBasis: 0 }}
        className={cn(
          "grid min-w-0 place-items-center border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
          shape,
          on
            ? cn(
                "translate-y-[2px] border-primary/60 shadow-[inset_0_-1px_0_rgba(0,0,0,0.4),0_0_20px_-4px_hsl(var(--primary)/0.55)]",
                s.light ? "bg-[#dcefe4]" : "bg-[#1f2a24]",
              )
            : s.light
              ? "border-[#cfcfcf] bg-[#e6e6e6] shadow-[inset_0_-3px_0_rgba(0,0,0,0.22)] hover:-translate-y-px hover:bg-[#f0f0f0] active:translate-y-[2px]"
              : "border-[#3a3a3a] bg-[#2e2e2e] shadow-[inset_0_-3px_0_rgba(0,0,0,0.45)] hover:-translate-y-px hover:bg-[#353535] active:translate-y-[2px]",
        )}
      >
        <s.Logo aria-hidden className="h-[55%] w-[55%]" />
      </button>
    );
  }

  return (
    <section
      data-testid="landing-code"
      className="relative overflow-x-clip py-24 text-white md:py-32"
    >
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel>Developer experience</SectionLabel>
          <h2 className="mt-4 font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]">
            <span className="text-white/40">Any stack.</span> One endpoint.
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed">
            <span className="text-white/85">Node, Python, Go, PHP…</span>
            <br />
            <span className="text-white/45">
              If it can make an HTTP request, it can send email.
            </span>
          </p>
        </div>

        {/* the keyboard drops onto the page the first time it's seen */}
        <div ref={boardRef} className="mt-16 [perspective:1600px] md:mt-20">
          <div
            className={cn(
              "mx-auto w-full max-w-[960px]",
              seen ? "kb-drop" : "opacity-0",
            )}
          >
            <div
              role="group"
              aria-label="Pick a stack"
              className="rounded-[14px] border border-[#3a3a3a] bg-[#262626] p-2.5 shadow-[0_50px_90px_-30px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] [transform:rotate(-1.5deg)] sm:rounded-[22px] sm:p-3 sm:[transform:rotateX(16deg)_rotate(-3deg)]"
            >
              <div className="space-y-2">
                {/* display strip, where the number row would be */}
                <div
                  aria-live="polite"
                  className={cn(
                    "flex flex-wrap items-center gap-x-2 gap-y-1 overflow-hidden rounded-md border border-[#1d1d1d] bg-[#0b0b0b] px-3 py-2.5 font-code text-[11px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.8)] sm:flex-nowrap sm:gap-3 sm:rounded-[10px] sm:px-4 sm:py-0 md:text-[12.5px]",
                    "sm:h-[42px] md:h-[52px]",
                  )}
                >
                  <key.Logo aria-hidden className="h-4 w-4 shrink-0" />
                  <span className="shrink-0 text-white/35">{key.label}</span>
                  <span className="order-last min-h-[2.6em] min-w-0 basis-full break-all text-white/85 sm:order-none sm:min-h-0 sm:basis-auto sm:truncate sm:break-normal">
                    {key.line.slice(0, typed)}
                    {!done ? (
                      <span className="ml-px inline-block h-[1em] w-[0.5em] translate-y-[2px] bg-primary/80" />
                    ) : null}
                  </span>
                  <span
                    className={cn(
                      "ml-auto shrink-0 text-primary transition-opacity duration-300",
                      done ? "opacity-100" : "opacity-0",
                    )}
                  >
                    → 202 queued
                  </span>
                </div>

                {/* phones: a simple keypad of stacks */}
                <div className="grid grid-cols-6 gap-1.5 sm:hidden">
                  {KEYS.map((k) => renderKey(k, "h-11 rounded-lg"))}
                </div>

                <div className="hidden space-y-2 sm:block">
                  {ROWS.map((row, r) => (
                    <div key={r} className="flex gap-1.5 md:gap-2">
                      {row.map((k, i) => {
                        if (typeof k === "number") {
                          return (
                            <span
                              key={i}
                              aria-hidden
                              style={{ flexGrow: k, flexBasis: 0 }}
                              className={cn(
                                "rounded-[10px] border border-[#1d1d1d] bg-[#151515] shadow-[inset_0_-3px_0_rgba(0,0,0,0.45)]",
                                KEY_H,
                              )}
                            />
                          );
                        }
                        return renderKey(BY_ID[k], cn("rounded-[10px]", KEY_H));
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <Reveal delay={0.2} className="mt-12 flex justify-center">
          <Link
            to="/docs"
            className="inline-flex items-center gap-1 text-[13px] text-white/55 transition-colors hover:text-primary"
          >
            Read the API docs <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
