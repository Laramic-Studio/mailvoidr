import { RevealText } from "@/components/marketing/landing/RevealText";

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
          className="flex items-center gap-3 rounded-full bg-white/[0.03] py-2.5 pl-3 pr-5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)]"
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
      <div className="mx-auto max-w-[1400px] px-5 text-center md:px-10">
        <div className="font-code text-[11px] uppercase tracking-[0.18em] text-white/40">Webhooks</div>
        <RevealText
          as="h2"
          className="mx-auto mt-5 max-w-[18ch] font-sora text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.045em]"
          text={`${EMAIL_EVENTS.length} email events. Every one signed.`}
        />
        <p className="mx-auto mt-5 max-w-lg text-[15.5px] leading-relaxed text-white/50">
          Subscribe to the events you care about. Each delivery carries an HMAC signature, and failed deliveries can be replayed.
        </p>
      </div>
      <div className="relative mt-14 space-y-3 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <Row />
        <Row reverse />
      </div>
    </section>
  );
}
