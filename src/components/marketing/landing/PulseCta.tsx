import { useEffect, useRef, useState } from "react";
import { FREE_SENDS_PER_MONTH } from "@/content/marketing/home";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { RevealText } from "./RevealText";
import { prefersReducedMotion } from "./useSmoothScroll";

/*
 * Home's closing section. The heartbeat pulse from the hero comes back, runs in
 * along a line, and lands on the button, which gives one green beat.
 */
export function PulseCta() {
  const ref = useRef<HTMLElement>(null);
  const [live, setLive] = useState(false);

  // Only beat while the section is on screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      data-testid="landing-cta"
      data-live={live ? "" : undefined}
      className="pulse-cta relative isolate overflow-x-clip px-5 py-28 text-center text-white md:px-10 md:py-40"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,#000_15%,transparent_65%)]"
      />

      <RevealText
        className="mx-auto max-w-[16ch] font-sora text-[clamp(2.3rem,4.6vw,4.2rem)] font-medium leading-[1.02] tracking-[-0.045em]"
        text="Your first send is a minute away."
      />
      <p className="mx-auto mt-5 max-w-md text-[16px] leading-relaxed text-white/50">
        Create a workspace, grab an API key and watch it land in your sandbox inbox.
      </p>

      {/* the line the pulse runs along, broken by the buttons */}
      <div className="mt-12 flex items-center justify-center gap-5">
        <span aria-hidden className="relative hidden h-px flex-1 overflow-hidden bg-white/[0.08] sm:block">
          <span className="pulse-cta-in" />
        </span>
        <div className="flex shrink-0 flex-col items-center gap-3 sm:flex-row">
          <span className="pulse-cta-beat rounded-md">
            <MarketingButton to="/register">Start sending free</MarketingButton>
          </span>
          <MarketingButton to="/docs" variant="secondary">
            Read the docs
          </MarketingButton>
        </div>
        <span aria-hidden className="relative hidden h-px flex-1 overflow-hidden bg-white/[0.08] sm:block">
          <span className="pulse-cta-out" />
        </span>
      </div>

      <p className="mt-6 font-code text-[11px] text-white/35">
        {FREE_SENDS_PER_MONTH} emails free every month · No card required
      </p>
    </section>
  );
}
