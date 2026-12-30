import { type FormEvent, type ReactNode, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Check, Copy, Send } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { TRAY, WELL } from "@/components/avara/styles";
import { FIELD } from "@/components/avara/TextField";
import { FormSelect } from "@/components/form/FormSelect";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { marketingButtonClass } from "@/components/marketing/MarketingButton";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { SUPPORT_EMAIL } from "@/content/marketing/contact";
import { submitContactForm } from "@/lib/api/contact";
import { cn } from "@/lib/utils";

const CHANNELS = [
  { label: "Email", note: "Questions, problems, or help moving over", value: SUPPORT_EMAIL, href: `mailto:${SUPPORT_EMAIL}`, copy: true },
  { label: "Phone", note: "Monday to Saturday, 9am to 6pm Lagos time", value: "+234 810 7131 225", href: "tel:+2348107131225", copy: true },
  { label: "Office", note: null, value: "283 Herbert Macaulay Way, Sabo, Yaba, Lagos, Nigeria", href: null, copy: false },
] as const;

const SELF_SERVE = [
  { to: "/docs", title: "Read the guides", body: "Step-by-step help, from your first email to the API." },
  { to: "/pricing", title: "See pricing", body: "Every plan, in dollars or Naira." },
  { to: "/status", title: "Check if something is down", body: "Whether Mailvoidr is working right now." },
] as const;

/** Matches the pricing tiers, so we can see which plan fits. Sent as free text. */
const VOLUMES = ["Not sure yet", "Up to 3,000 a month", "Up to 50,000 a month", "Up to 250,000 a month", "Up to 750,000 a month", "More than 1M a month"];
const VOLUME_OPTIONS = VOLUMES.map((v) => ({ value: v, label: v }));

const fieldClass = cn(FIELD, "h-11 rounded-full text-[14px]");

function Label({ children, htmlFor }: { children: ReactNode; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block px-1 text-[13px]">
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
        {required ? null : <span className="ml-1.5 text-muted-foreground">(optional)</span>}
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
      className={cn(WELL, "grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50")}
    >
      {copied ? <Check className="pop-in h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

export default function Contact() {
  const [volume, setVolume] = useState<string>(VOLUMES[0]);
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
        volume: volume || undefined,
        message: String(formData.get("message") ?? ""),
      });
      setSent(true);
      form.reset();
      setVolume(VOLUMES[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send your message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <MarketingLayout immersive>
      <section data-testid="contact-hero" className="px-5 pb-12 pt-[138px] md:px-10 md:pb-16 md:pt-[154px]">
        <div className="mx-auto max-w-[900px] text-center">
          <RevealText as="h1" onMount className="text-balance text-[clamp(2.6rem,5.4vw,4.6rem)] font-normal leading-[1.04] tracking-[-0.04em]" text="Talk to a person" />
          <p className="mx-auto mt-6 max-w-[36rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">
            Ask a question, tell us about a problem, or get help choosing a plan or moving from another service. We read every message and reply by email within one working day.
          </p>
        </div>
      </section>

      <section className="px-5 pb-16 md:px-10 md:pb-24">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
          <Reveal>
            <form onSubmit={handleSubmit} data-testid="contact-form" className={cn(TRAY, "p-6 md:p-8")}>
              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="First name" name="first" required autoComplete="given-name" placeholder="Ada" />
                  <Field label="Last name" name="last" required autoComplete="family-name" placeholder="Okafor" />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
                  <Field label="Company or project" name="company" autoComplete="organization" />
                </div>
                <div>
                  <p className="mb-1.5 px-1 text-[13px]">How many emails do you send a month?</p>
                  <FormSelect value={volume} onValueChange={setVolume} options={VOLUME_OPTIONS} ariaLabel="How many emails do you send a month?" data-testid="contact-volume" />
                </div>
                <div>
                  <Label htmlFor="contact-field-message">Message</Label>
                  <textarea
                    id="contact-field-message"
                    name="message"
                    data-testid="contact-message"
                    rows={6}
                    required
                    className={cn(FIELD, "block resize-y rounded-[1.25rem] py-3 text-[14px] leading-relaxed")}
                    placeholder="What can we help with? If something went wrong, tell us what you saw and which domain or email it was."
                  />
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-foreground/[0.06] pt-6">
                <button
                  data-testid="contact-submit"
                  type="submit"
                  disabled={submitting}
                  className={cn(
                    marketingButtonClass("primary", "md", "disabled:cursor-wait"),
                    sent && !submitting && "border-primary/40 bg-primary/10 text-primary hover:bg-primary/10",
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
                <p aria-live="polite" className={cn("text-[13px]", error ? "text-destructive" : sent ? "text-primary" : "text-muted-foreground")}>
                  {error ?? (sent ? "Thanks. We'll reply within one working day." : "We reply within one working day.")}
                </p>
              </div>
            </form>
          </Reveal>

          <div className="space-y-4">
            <Reveal delay={0.05}>
              <div className={cn(TRAY, "p-2")}>
                <h2 className="px-4 pb-1 pt-4 text-[15px] font-medium tracking-tight">Reach us directly</h2>
                <ul className="divide-y divide-foreground/[0.06]">
                  {CHANNELS.map((c) => (
                    <li key={c.value} className="flex items-start gap-3 px-4 py-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] text-muted-foreground">{c.label}</p>
                        {c.href ? (
                          <a href={c.href} className="mt-0.5 block break-words text-[15px] transition-colors hover:text-primary">
                            {c.value}
                          </a>
                        ) : (
                          <p className="mt-0.5 text-[14.5px] leading-snug">{c.value}</p>
                        )}
                        {c.note && <p className="mt-1 text-[12.5px] text-muted-foreground">{c.note}</p>}
                      </div>
                      {c.copy ? <CopyButton value={c.value} /> : null}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className={cn(TRAY, "p-2")}>
                <h2 className="px-4 pb-1 pt-4 text-[15px] font-medium tracking-tight">Or find it yourself</h2>
                <ul>
                  {SELF_SERVE.map((s) => (
                    <li key={s.to}>
                      <Link to={s.to} className="group flex items-start gap-3 rounded-[1.25rem] px-4 py-3.5 outline-none transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.04]">
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14.5px]">{s.title}</span>
                          <span className="mt-0.5 block text-[13px] text-muted-foreground">{s.body}</span>
                        </span>
                        <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <ClosingCta testId="contact-cta" title="Or just start sending." />
    </MarketingLayout>
  );
}
