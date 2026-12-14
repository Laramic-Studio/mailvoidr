import { type FormEvent, type ReactNode, useState } from "react";
import { Check, ChevronDown, Copy, Mail, MapPin, MessageSquare, Phone, Send } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { Eyebrow, SpotlightCard } from "@/components/marketing/landing/PageHero";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { submitContactForm } from "@/lib/api/contact";
import { cn } from "@/lib/utils";

const CHANNELS = [
  { icon: Mail, value: "mailvoidr-sales@gmail.com", sub: "Sales & migrations", href: "mailto:mailvoidr-sales@gmail.com", copy: true },
  { icon: MessageSquare, value: "mailvoidr-support@gmail.com", sub: "Customer support", href: "mailto:mailvoidr-support@gmail.com", copy: true },
  { icon: Phone, value: "+234 810 7131 225", sub: "Mon–Sat · 9–6 WAT", href: "tel:+2348107131225", copy: true },
  { icon: MapPin, value: "283 Herbert Macaulay Way, Sabo, Yaba, Lagos, Nigeria", sub: "HQ", href: null, copy: false },
] as const;

const VOLUMES = ["< 50k / month", "50k – 500k / month", "500k – 5M / month", "5M+ / month"];

const fieldClass =
  "w-full rounded-xl bg-white/[0.03] px-4 py-3 text-[14.5px] text-white placeholder:text-white/25 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)] outline-none transition-[box-shadow,background-color] duration-300 hover:bg-white/[0.045] focus:bg-white/[0.05] focus:shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.7),0_0_0_4px_hsl(var(--primary)/0.12)]";

function Label({ children, htmlFor }: { children: ReactNode; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block font-code text-[10.5px] uppercase tracking-[0.16em] text-white/45">
      {children}
    </label>
  );
}

function Field({ label, name, type = "text", required = false, autoComplete }: { label: string; name: string; type?: string; required?: boolean; autoComplete?: string }) {
  const id = `contact-field-${name}`;
  return (
    <div>
      <Label htmlFor={id}>
        {label}
        {required ? null : <span className="ml-1.5 normal-case tracking-normal text-white/25">optional</span>}
      </Label>
      <input id={id} data-testid={`contact-${name}`} name={name} type={type} required={required} autoComplete={autoComplete} className={fieldClass} />
    </div>
  );
}

function ChannelCard({ channel }: { channel: (typeof CHANNELS)[number] }) {
  const [copied, setCopied] = useState(false);
  const Icon = channel.icon;
  return (
    <SpotlightCard className="p-5">
      <div className="flex items-start gap-4">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-code text-[10.5px] uppercase tracking-[0.14em] text-white/40">{channel.sub}</div>
          {channel.href ? (
            <a href={channel.href} className="mt-1 block break-words text-[14.5px] text-white/90 transition-colors hover:text-primary">
              {channel.value}
            </a>
          ) : (
            <div className="mt-1 text-[14.5px] leading-snug text-white/80">{channel.value}</div>
          )}
        </div>
        {channel.copy ? (
          <button
            type="button"
            aria-label={`Copy ${channel.value}`}
            onClick={() => {
              void navigator.clipboard?.writeText(channel.value).then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              });
            }}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-white/35 outline-none transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-primary/50"
          >
            {copied ? <Check className="pop-in h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        ) : null}
      </div>
    </SpotlightCard>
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
      <section data-testid="contact-hero" className="relative overflow-x-clip px-5 pb-28 pt-36 text-white md:px-10 md:pt-44">
        <div aria-hidden className="pointer-events-none absolute -top-32 left-[5%] h-[520px] w-[820px] rounded-full bg-primary/[0.08] blur-[140px]" />
        <div aria-hidden className="pointer-events-none absolute -right-40 bottom-0 h-[460px] w-[620px] rounded-full bg-primary/[0.06] blur-[140px]" />

        <div className="relative mx-auto grid max-w-[1400px] gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <div>
            <Eyebrow>Contact</Eyebrow>
            <h1 className="mt-7 font-sora text-[clamp(2.6rem,5.2vw,4.75rem)] font-medium leading-[0.98] tracking-[-0.05em]">
              <RevealText as="span" onMount delay={0.1} className="block" text="Let's talk shipping" />
              <RevealText
                as="span"
                onMount
                delay={0.25}
                className="block"
                wordClassName={() => "bg-gradient-to-br from-[#c8ffe3] via-[#6ef0b2] to-primary bg-clip-text text-transparent"}
                text="email at scale."
              />
            </h1>
            <p className="mt-7 max-w-md text-[16px] leading-relaxed text-white/55 md:text-[17px]">
              Have questions or need help getting started? Send us a note — we’re here to help.
            </p>

            <div className="mt-10 grid max-w-xl gap-3">
              {CHANNELS.map((c, i) => (
                <Reveal key={c.value} delay={0.1 + i * 0.06}>
                  <ChannelCard channel={c} />
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal delay={0.15}>
            <form
              onSubmit={handleSubmit}
              data-testid="contact-form"
              className="relative overflow-hidden rounded-[28px] bg-[#0a0a0a]/90 p-6 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_60px_140px_-60px_rgba(62,207,142,0.4)] backdrop-blur md:p-9"
            >
              <div aria-hidden className="pointer-events-none absolute -top-24 right-0 h-56 w-72 rounded-full bg-primary/[0.12] blur-[90px]" />
              <div className="relative flex items-center justify-between">
                <div>
                  <div className="font-sora text-[22px] font-medium tracking-[-0.02em]">Send us a message</div>
                  <div className="mt-1 text-[13px] text-white/40">We reply within one business day.</div>
                </div>
                <span className="hidden h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary sm:grid">
                  <Mail className="h-5 w-5" />
                </span>
              </div>

              <div className="relative mt-8 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <Field label="First name" name="first" required autoComplete="given-name" />
                  <Field label="Last name" name="last" required autoComplete="family-name" />
                </div>
                <Field label="Work email" name="email" type="email" required autoComplete="email" />
                <Field label="Company" name="company" autoComplete="organization" />
                <div>
                  <Label htmlFor="contact-field-volume">Estimated volume</Label>
<div className="relative">
                  <select
                    id="contact-field-volume"
                    name="volume"
                    data-testid="contact-volume"
                    defaultValue="50k – 500k / month"
                    className={cn(fieldClass, "appearance-none pr-10 [color-scheme:dark]")}
                  >
                    {VOLUMES.map((v) => (
                      <option key={v} className="bg-[#111]">
                        {v}
                      </option>
                    ))}
                  </select>
                  <ChevronDown aria-hidden className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="contact-field-message">Message</Label>
                  <textarea
                    id="contact-field-message"
                    name="message"
                    data-testid="contact-message"
                    rows={5}
                    required
                    className={cn(fieldClass, "resize-none")}
                    placeholder="Tell us what you're sending and how much…"
                  />
                </div>

                <button
                  data-testid="contact-submit"
                  type="submit"
                  disabled={submitting}
                  className={cn(
                    "group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full text-[14.5px] font-medium outline-none transition-all duration-500 focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-wait",
                    sent && !submitting
                      ? "bg-primary/15 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.5)]"
                      : "bg-primary text-black shadow-[0_0_30px_-4px_hsl(var(--primary)/0.6)] hover:shadow-[0_0_44px_-2px_hsl(var(--primary)/0.85)]",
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
                      Send message <Send className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12 group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
                {sent ? <p className="text-center text-[13px] text-primary">We'll be in touch within one business day.</p> : null}
                {error ? <p className="text-center text-[13px] text-destructive">{error}</p> : null}
              </div>
            </form>
          </Reveal>
        </div>
      </section>
    </MarketingLayout>
  );
}
