import { type FormEvent, type ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import { Check, ChevronDown, Copy, Send } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { Reveal, RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";
import { SimpleCta } from "@/components/marketing/SimpleCta";
import { submitContactForm } from "@/lib/api/contact";
import { cn } from "@/lib/utils";

const CHANNELS = [
  { label: "Email · sales, support and migrations", value: "mailvoidr@gmail.com", href: "mailto:mailvoidr@gmail.com", copy: true },
  { label: "Phone · Mon–Sat, 9–6 WAT", value: "+234 810 7131 225", href: "tel:+2348107131225", copy: true },
  { label: "Office", value: "283 Herbert Macaulay Way, Sabo, Yaba, Lagos, Nigeria", href: null, copy: false },
] as const;

const SELF_SERVE = [
  { to: "/docs", title: "Read the docs", body: "Guides, the API reference and SMTP setup." },
  { to: "/pricing", title: "See pricing", body: "Every plan line by line, in dollars or Naira." },
  { to: "/status", title: "Check status", body: "Whether the API and sending are up right now." },
] as const;

/** Matches the pricing tiers, so sales can see which plan fits. Sent as free text. */
const VOLUMES = ["Not sure yet", "Up to 3,000 a month", "Up to 50,000 a month", "Up to 250,000 a month", "Up to 750,000 a month", "More than 1M a month"];

const fieldClass =
  "w-full rounded-md border border-[#2b2b2b] bg-[#121212] px-3.5 py-2.5 text-[14px] text-white placeholder:text-white/25 outline-none transition-colors duration-200 hover:border-white/20 focus:border-primary/70 focus:ring-2 focus:ring-primary/20";

function Label({ children, htmlFor }: { children: ReactNode; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] text-white/70">
      {children}
    </label>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
  autoComplete,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
}) {
  const id = `contact-field-${name}`;
  return (
    <div>
      <Label htmlFor={id}>
        {label}
        {required ? null : <span className="ml-1.5 text-white/30">optional</span>}
      </Label>
      <input
        id={id}
        data-testid={`contact-${name}`}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={fieldClass}
      />
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy ${value}`}
      onClick={() => {
        void navigator.clipboard?.writeText(value).then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        });
      }}
      className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-white/35 outline-none transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-primary/50"
    >
      {copied ? <Check className="pop-in h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      await submitContactForm({
        first_name: String(formData.get("first") ?? ""),
        last_name: String(formData.get("last") ?? ""),
        email: String(formData.get("email") ?? ""),
        company: String(formData.get("company") ?? "") || undefined,
        volume: String(formData.get("volume") ?? "") || undefined,
        message: String(formData.get("message") ?? ""),
      });
      setSent(true);
      form.reset();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send your message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MarketingLayout immersive>
      {/* Hero */}
      <section data-testid="contact-hero" className="relative px-5 pb-12 pt-36 text-white md:px-10 md:pt-44">
        <div className="mx-auto grid max-w-[1400px] gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <SectionLabel>Contact</SectionLabel>
            <h1 className="mt-6 font-sora text-[clamp(2.5rem,5.2vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.045em]">
              <RevealText as="span" onMount delay={0.05} className="block" text="Let's talk email." />
              <RevealText as="span" onMount delay={0.2} className="block text-white/40" text="A person reads every message." />
            </h1>
          </div>
          <p className="max-w-md text-[16px] leading-relaxed text-white/55">
            Ask a question, report a problem, or tell us what you’re sending and we’ll help you pick a plan or move over from another
            provider. We reply by email within one business day.
          </p>
        </div>
      </section>

      {/* Form + ways to reach us */}
      <section className="relative px-5 pb-24 pt-8 text-white md:px-10 md:pb-32">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <Reveal>
            <form onSubmit={handleSubmit} data-testid="contact-form" className="rounded-xl border border-[#2b2b2b] bg-[#161616] p-6 md:p-8">
              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="First name" name="first" required autoComplete="given-name" placeholder="Ada" />
                  <Field label="Last name" name="last" required autoComplete="family-name" placeholder="Okafor" />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Work email" name="email" type="email" required autoComplete="email" placeholder="you@company.com" />
                  <Field label="Company" name="company" autoComplete="organization" />
                </div>
                <div>
                  <Label htmlFor="contact-field-volume">Emails you send a month</Label>
                  <div className="relative">
                    <select
                      id="contact-field-volume"
                      name="volume"
                      data-testid="contact-volume"
                      defaultValue={VOLUMES[0]}
                      className={cn(fieldClass, "appearance-none pr-10 [color-scheme:dark]")}
                    >
                      {VOLUMES.map((v) => (
                        <option key={v} className="bg-[#111]">
                          {v}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="contact-field-message">Message</Label>
                  <textarea
                    id="contact-field-message"
                    name="message"
                    data-testid="contact-message"
                    rows={6}
                    required
                    className={cn(fieldClass, "resize-y")}
                    placeholder="What do you need help with? Include any error message or the domain involved."
                  />
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-[#262626] pt-6">
                <button
                  data-testid="contact-submit"
                  type="submit"
                  disabled={submitting}
                  className={cn(
                    "inline-flex h-[38px] items-center justify-center gap-2 rounded-md border px-4 text-[14px] font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-wait",
                    sent && !submitting
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-primary/60 bg-[hsl(151_75%_22%)] text-white hover:border-primary/80 hover:bg-[hsl(151_75%_26%)]",
                  )}
                >
                  {sent && !submitting ? (
                    <>
                      <Check className="pop-in h-4 w-4" /> Message sent
                    </>
                  ) : submitting ? (
                    <>
                      <Send className="contact-fly h-4 w-4" /> Sending…
                    </>
                  ) : (
                    <>
                      Send message <Send className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
                <p aria-live="polite" className={cn("text-[13px]", error ? "text-destructive" : sent ? "text-primary" : "text-white/40")}>
                  {error ?? (sent ? "Thanks. We’ll reply within one business day." : "We reply within one business day.")}
                </p>
              </div>
            </form>
          </Reveal>

          <div className="space-y-12">
            <div>
              <h2 className="text-[15px] font-medium">Reach us directly</h2>
              <ul className="mt-4 divide-y divide-[#262626] border-y border-[#262626]">
                {CHANNELS.map((c) => (
                  <li key={c.value} className="flex items-start gap-3 py-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] text-white/40">{c.label}</p>
                      {c.href ? (
                        <a href={c.href} className="mt-1 block break-words font-code text-[13.5px] text-white/90 transition-colors hover:text-primary">
                          {c.value}
                        </a>
                      ) : (
                        <p className="mt-1 text-[14px] leading-snug text-white/80">{c.value}</p>
                      )}
                    </div>
                    {c.copy ? <CopyButton value={c.value} /> : null}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-[15px] font-medium">Find it yourself</h2>
              <ul className="mt-4 divide-y divide-[#262626] border-y border-[#262626]">
                {SELF_SERVE.map((s) => (
                  <li key={s.to}>
                    <Link to={s.to} className="group block py-4 outline-none">
                      <span className="text-[14px] text-white underline decoration-white/25 underline-offset-4 transition-colors group-hover:decoration-primary group-focus-visible:decoration-primary">
                        {s.title}
                      </span>
                      <span className="mt-1 block text-[13px] text-white/45">{s.body}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <SimpleCta
        testId="contact-cta"
        title="Or just start sending."
        note="3,000 emails free every month. No card required."
      />
    </MarketingLayout>
  );
}
