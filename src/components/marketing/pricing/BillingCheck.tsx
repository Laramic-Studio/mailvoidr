import { useEffect, useRef, useState } from "react";
import { TRAY, WELL } from "@/components/avara/styles";
import { Reveal } from "@/components/marketing/landing/RevealText";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
import { cn } from "@/lib/utils";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { BILLING_CHECK } from "@/content/marketing/pricing";

/* Sample numbers for the panel. Labelled as sample data under it. */
const SAMPLE = {
  plan: "Starter",
  renews: "Ends 14 Jan 2027",
  price: "$15 / mo",
  rows: [
    { label: "Emails", used: 31_204, limit: 50_000 },
    { label: "Domains", used: 3, limit: 10 },
    { label: "Throwaway inboxes", used: 12, limit: 100 },
  ],
  reminders: [5, 3, 1],
};

function Meter({ label, used, limit, on, delay }: { label: string; used: number; limit: number; on: boolean; delay: number }) {
  const pct = Math.round((used / limit) * 100);
  return (
    <div className="px-5 py-4">
      <div className="flex items-baseline justify-between gap-4 text-[13px] tabular-nums">
        <span>{label}</span>
        <span className="text-muted-foreground">
          <span className="text-foreground">{used.toLocaleString("en-US")}</span> of {limit.toLocaleString("en-US")}
        </span>
      </div>
      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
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
    <section data-testid="pricing-billing" className="relative px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto grid max-w-[1180px] items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <SectionHeading title={BILLING_CHECK.title}>{BILLING_CHECK.body}</SectionHeading>

        <Reveal>
          <div ref={ref} className={cn(TRAY, "overflow-hidden")}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="text-[14px] font-medium">{SAMPLE.plan}</span>
                <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[12px] text-primary">
                  Active
                </span>
              </div>
              <span className="text-[12.5px] text-muted-foreground">
                {SAMPLE.renews} · {SAMPLE.price}
              </span>
            </div>

            <div className="divide-y divide-border/50">
              {SAMPLE.rows.map((r, i) => (
                <Meter key={r.label} {...r} on={on} delay={i * 160} />
              ))}
            </div>

            <div className="border-t border-border/50 px-5 py-4">
              <p className="text-[13px] text-muted-foreground">Reminder emails before your plan ends</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SAMPLE.reminders.map((d, i) => (
                  <span
                    key={d}
                    className={cn(WELL, "rounded-full px-3 py-1 text-[12.5px] transition-opacity duration-500")}
                    style={{ opacity: on ? 1 : 0.3, transitionDelay: `${700 + i * 180}ms` }}
                  >
                    {d} {d === 1 ? "day" : "days"} before
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p className="mt-3 px-2 text-[13px] text-muted-foreground">{BILLING_CHECK.note}</p>
        </Reveal>
      </div>
    </section>
  );
}
