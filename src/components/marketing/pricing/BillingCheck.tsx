import { useEffect, useRef, useState } from "react";
import { Reveal, RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { BILLING_CHECK } from "@/content/marketing/pricing";

/* Sample numbers for the panel. Labelled as sample data under it. */
const SAMPLE = {
  plan: "Starter",
  renews: "Ends 14 Jan 2027",
  price: "$20 / mo",
  rows: [
    { label: "Emails", used: 31_204, limit: 50_000 },
    { label: "Domains", used: 3, limit: 10 },
    { label: "Virtual inboxes", used: 12, limit: 100 },
  ],
  reminders: [5, 3, 1],
};

function Meter({ label, used, limit, on, delay }: { label: string; used: number; limit: number; on: boolean; delay: number }) {
  const pct = Math.round((used / limit) * 100);
  return (
    <div className="px-5 py-4">
      <div className="flex items-baseline justify-between gap-4 font-code text-[12px]">
        <span className="text-white/70">{label}</span>
        <span className="text-white/45">
          <span className="text-white">{used.toLocaleString("en-US")}</span> of {limit.toLocaleString("en-US")}
        </span>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-[1600ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
          style={{ width: on ? `${pct}%` : "0%", transitionDelay: `${delay}ms` }}
        />
      </div>
    </div>
  );
}

export function BillingCheck() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section data-testid="pricing-billing" className="relative px-5 py-24 text-white md:px-10 md:py-32">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <SectionLabel>{BILLING_CHECK.eyebrow}</SectionLabel>
          <RevealText
            as="h2"
            className="mt-4 max-w-[12ch] font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]"
            text={BILLING_CHECK.title}
          />
          <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-white/50">{BILLING_CHECK.body}</p>
        </div>

        <Reveal>
          <div ref={ref} className="overflow-hidden rounded-xl border border-[#2b2b2b] bg-[#161616] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#262626] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="text-[14px] font-medium">{SAMPLE.plan}</span>
                <span className="inline-flex items-center gap-1.5 rounded border border-primary/30 px-1.5 py-0.5 font-code text-[10px] text-primary">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Active
                </span>
              </div>
              <span className="font-code text-[11.5px] text-white/40">
                {SAMPLE.renews} · {SAMPLE.price}
              </span>
            </div>

            <div className="divide-y divide-[#262626]">
              {SAMPLE.rows.map((r, i) => (
                <Meter key={r.label} {...r} on={on} delay={i * 160} />
              ))}
            </div>

            <div className="border-t border-[#262626] bg-[#1a1a1a] px-5 py-4">
              <p className="font-code text-[10px] uppercase tracking-[0.12em] text-white/35">Renewal reminders</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SAMPLE.reminders.map((d, i) => (
                  <span
                    key={d}
                    className="rounded-md border border-[#2b2b2b] bg-[#161616] px-2.5 py-1 font-code text-[11.5px] text-white/60 transition-opacity duration-500"
                    style={{ opacity: on ? 1 : 0.3, transitionDelay: `${700 + i * 180}ms` }}
                  >
                    {d} {d === 1 ? "day" : "days"} before
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-3 text-[12px] text-white/35">{BILLING_CHECK.note}</p>
        </Reveal>
      </div>
    </section>
  );
}
