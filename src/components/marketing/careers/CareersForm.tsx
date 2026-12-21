import { type FormEvent, type ReactNode, useState } from "react";
import { Check, Send } from "lucide-react";
import { TRAY } from "@/components/avara/styles";
import { FIELD } from "@/components/avara/TextField";
import { FormSelect } from "@/components/form/FormSelect";
import { marketingButtonClass } from "@/components/marketing/MarketingButton";
import { Reveal } from "@/components/marketing/landing/RevealText";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
import { CAREERS_FORM } from "@/content/marketing/careers";
import { submitContactForm } from "@/lib/api/contact";
import { cn } from "@/lib/utils";

const fieldClass = cn(FIELD, "h-11 rounded-full text-[14px]");
const AREA_OPTIONS = CAREERS_FORM.areas.map((a) => ({ value: a, label: a }));

function Field({ label, name, type = "text", required, autoComplete, placeholder }: { label: string; name: string; type?: string; required?: boolean; autoComplete?: string; placeholder?: string }) {
  const id = `careers-field-${name}`;
  return (
    <div>
      <Label htmlFor={id} optional={!required}>
        {label}
      </Label>
      <input id={id} data-testid={`careers-${name}`} name={name} type={type} required={required} autoComplete={autoComplete} placeholder={placeholder} className={fieldClass} />
    </div>
  );
}

function Label({ children, htmlFor, optional }: { children: ReactNode; htmlFor: string; optional?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block px-1 text-[13px]">
      {children}
      {optional && <span className="ml-1.5 text-muted-foreground">(optional)</span>}
    </label>
  );
}

/**
 * The way to reach out. It goes through the contact form endpoint, so it lands in the admin
 * Contact inbox, marked "Careers: <area>" in the company column.
 */
export function CareersForm() {
  const [area, setArea] = useState<string>(CAREERS_FORM.areas[0]);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { email, tips } = CAREERS_FORM;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = event.currentTarget;
    const data = new FormData(form);
    const links = String(data.get("links") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    try {
      await submitContactForm({
        first_name: String(data.get("first") ?? ""),
        last_name: String(data.get("last") ?? ""),
        email: String(data.get("email") ?? ""),
        company: `Careers: ${area}`,
        message: links ? `${message}\n\nLinks: ${links}` : message,
      });
      setSent(true);
      form.reset();
      setArea(CAREERS_FORM.areas[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send your message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="reach-out" data-testid="careers-reach-out" className="scroll-mt-20 px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading centered title={CAREERS_FORM.title}>
          {CAREERS_FORM.subtitle}
        </SectionHeading>

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
          <Reveal>
            <form onSubmit={handleSubmit} data-testid="careers-form" className={cn(TRAY, "p-6 md:p-8")}>
              <div className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="First name" name="first" required autoComplete="given-name" placeholder="Ada" />
                  <Field label="Last name" name="last" required autoComplete="family-name" placeholder="Okafor" />
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
                  <div>
                    <p className="mb-1.5 px-1 text-[13px]">What would you like to work on?</p>
                    <FormSelect value={area} onValueChange={setArea} options={AREA_OPTIONS} ariaLabel="What would you like to work on?" />
                  </div>
                </div>
                <Field label="Links to your work" name="links" placeholder="Portfolio, GitHub, LinkedIn or anything you've made" />
                <div>
                  <Label htmlFor="careers-field-message">Message</Label>
                  <textarea
                    id="careers-field-message"
                    name="message"
                    data-testid="careers-message"
                    rows={6}
                    required
                    maxLength={4500}
                    className={cn(FIELD, "block resize-y rounded-[1.25rem] py-3 text-[14px] leading-relaxed")}
                    placeholder={CAREERS_FORM.messagePlaceholder}
                  />
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4 border-t border-foreground/[0.06] pt-6">
                <button
                  data-testid="careers-submit"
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
                  {error ?? (sent ? "Thanks. We'll get back to you by email." : "We reply by email.")}
                </p>
              </div>
            </form>
          </Reveal>

          <div className="space-y-4">
            <Reveal delay={0.05}>
              <div className={cn(TRAY, "p-2")}>
                <h3 className="px-4 pb-1 pt-4 text-[15px] font-medium tracking-tight">{tips.title}</h3>
                <ul className="divide-y divide-foreground/[0.06]">
                  {tips.items.map(([title, body]) => (
                    <li key={title} className="px-4 py-4">
                      <p className="text-[14.5px]">{title}</p>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className={cn(TRAY, "px-6 py-5")}>
                <p className="text-[13px] text-muted-foreground">{email.label}</p>
                <a href={`mailto:${email.value}?subject=${encodeURIComponent(email.subject)}`} className="mt-0.5 block text-[15px] transition-colors hover:text-primary">
                  {email.value}
                </a>
                <p className="mt-1 text-[12.5px] text-muted-foreground">Put “{email.subject}” in the subject.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
