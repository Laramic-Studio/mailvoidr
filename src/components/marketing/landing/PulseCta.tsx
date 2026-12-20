import { useEffect, useRef, useState } from "react";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { FREE_SENDS_PER_MONTH } from "@/content/marketing/home";
import { FreeDots } from "./free/FreeDots";
import { prefersReducedMotion } from "./useSmoothScroll";

/*
 * The homepage's last section: the free allowance drawn in dots, then the way in.
 * A pulse runs along the line and lands on the button, which gives one green beat.
 */
export function PulseCta() {
  const ref = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} data-testid="landing-cta" data-live={live ? "" : undefined} className="pulse-cta px-5 py-20 md:px-10 md:py-24">
      <div className="mx-auto max-w-[1180px] text-center">
        <div className="mx-auto max-w-[900px]">
          <FreeDots text={FREE_SENDS_PER_MONTH} on={live} />
        </div>
        <h2 className="mx-auto mt-6 max-w-[18ch] text-balance text-[clamp(2rem,3.8vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.035em]">
          <span className="sr-only">{FREE_SENDS_PER_MONTH} </span>emails free every month. Start today.
        </h2>
        <p className="mx-auto mt-4 max-w-[34rem] text-pretty text-[16px] leading-relaxed text-muted-foreground">
          Newsletters are free too, for up to 3,000 subscribers, and they don't use up your emails. No card required.
        </p>

        {/* the line the pulse runs along, broken by the buttons */}
        <div className="mt-10 flex items-center justify-center gap-5">
          <span aria-hidden className="relative hidden h-px flex-1 overflow-hidden bg-foreground/10 sm:block">
            <span className="pulse-cta-in" />
          </span>
          <div className="flex shrink-0 flex-col items-center gap-3 sm:flex-row">
            <span className="pulse-cta-beat rounded-full">
              <MarketingButton to="/register" size="lg">Start sending free</MarketingButton>
            </span>
            <MarketingButton to="/pricing" variant="secondary" size="lg">See all plans</MarketingButton>
          </div>
          <span aria-hidden className="relative hidden h-px flex-1 overflow-hidden bg-foreground/10 sm:block">
            <span className="pulse-cta-out" />
          </span>
        </div>
      </div>
    </section>
  );
}
