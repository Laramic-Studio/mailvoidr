import { RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";

// Mirrors WebhookEventCatalog::all() on the server (email.* events).
const EMAIL_EVENTS = [
  ["email.queued", "Accepted into the queue"],
  ["email.sent", "Handed off to the MTA"],
  ["email.delivered", "Accepted by the recipient server"],
  ["email.deferred", "Temporary failure, retrying"],
  ["email.bounced", "Permanent failure"],
  ["email.failed", "Failed before delivery"],
  ["email.complained", "Marked as spam"],
  ["email.opened", "Tracking pixel hit"],
  ["email.clicked", "Tracked link click"],
] as const;

const BAD = new Set(["email.bounced", "email.failed", "email.complained"]);

function Row({ reverse }: { reverse?: boolean }) {
  const items = reverse ? [...EMAIL_EVENTS].reverse() : EMAIL_EVENTS;
  return (
    <div className="flex w-max gap-3 pr-3 fx-marquee" data-reverse={reverse || undefined}>
      {[...items, ...items].map(([ev, label], i) => (
        <div
          key={`${ev}-${i}`}
          aria-hidden={i >= items.length || undefined}
          className="flex items-center gap-3 rounded-md border border-[#2b2b2b] bg-[#161616] py-2.5 pl-3 pr-5"
        >
          <span className={`h-2 w-2 rounded-full ${BAD.has(ev) ? "bg-[#ff8a8a]" : "bg-primary"}`} />
          <span className="font-code text-[13px] text-white/85">{ev}</span>
          <span className="text-[12.5px] text-white/35">{label}</span>
        </div>
      ))}
    </div>
  );
}

export function EventStream() {
  return (
    <section data-testid="features-events" className="relative overflow-hidden py-24 text-white md:py-32">
      <div className="mx-auto grid max-w-[calc(1400px+5rem)] gap-6 px-5 md:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <div>
          <SectionLabel>Webhooks</SectionLabel>
          <RevealText
            as="h2"
            className="mt-4 max-w-[16ch] font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]"
            text={`${EMAIL_EVENTS.length} email events. Every one signed.`}
          />
        </div>
        <p className="max-w-md text-[15px] leading-relaxed text-white/50 lg:justify-self-end">
          Subscribe to the events you care about. Each delivery carries an HMAC signature you can check, and failed deliveries can be replayed. On paid plans.
        </p>
      </div>
      <div className="relative mt-14 space-y-3 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <Row />
        <Row reverse />
      </div>
    </section>
  );
}
