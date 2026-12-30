import { useEffect, useRef, useState } from "react";
import { FREE_SENDS_PER_MONTH } from "@/content/marketing/home";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { RevealText } from "./RevealText";
import { isDesktopPointer, prefersReducedMotion } from "@/lib/motion-preference";

export function FinalCta({
  title = "Your first send is a minute away.",
  body = "Create a workspace, grab an API key and watch it land in your sandbox inbox.",
  testId = "landing-cta",
  primary = { to: "/register", label: "Start sending free" },
  secondary = { to: "/docs", label: "Read the docs" },
}: {
  title?: string;
  body?: string;
  testId?: string;
  primary?: { to: string; label: string };
  secondary?: { to: string; label: string };
} = {}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  // The horizon rises into place the first time the section scrolls into view.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Spotlight + horizon highlight follow the cursor via CSS variables (no re-renders).
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || !isDesktopPointer()) return;
    function move(e: MouseEvent) {
      const r = el!.getBoundingClientRect();
      el!.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el!.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
      // The brightest point of the rim drifts gently toward the cursor.
      el!.style.setProperty("--hx", `${50 + (((e.clientX - r.left) / r.width) * 100 - 50) * 0.35}%`);
    }
    el.addEventListener("mousemove", move);
    return () => el.removeEventListener("mousemove", move);
  }, []);

  return (
    <section
      ref={ref}
      data-testid={testId}
      className="relative isolate overflow-x-clip px-5 pb-36 pt-[240px] text-center text-white md:px-10 md:pb-52 md:pt-[min(330px,30vw)]"
      style={{ ["--mx" as string]: "50%", ["--my" as string]: "50%" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 transition-[background] duration-300"
        style={{ background: "radial-gradient(600px circle at var(--mx) var(--my), hsl(var(--primary) / 0.07), transparent 60%)" }}
      />
      <div aria-hidden className="horizon" data-in={inView ? "" : undefined}>
        <div className="horizon-rays" />
        <div className="horizon-glow" />
        <div className="horizon-body">
          <div className="horizon-disc">
            <div className="horizon-rim" />
            <div className="horizon-core" />
            <div className="horizon-inner" />
          </div>
        </div>
      </div>

      <RevealText
        className="mx-auto max-w-[14ch] font-sora text-[clamp(2.75rem,7vw,6.5rem)] font-medium leading-[0.95] tracking-[-0.05em]"
        text={title}
      />
      <p className="mx-auto mt-7 max-w-lg text-[16px] leading-relaxed text-white/55">
        {body}
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-2.5">
        <MarketingButton to={primary.to} data-testid="cta-primary">
          {primary.label}
        </MarketingButton>
        <MarketingButton to={secondary.to} variant="secondary">
          {secondary.label}
        </MarketingButton>
      </div>
      <p className="mt-4 text-[13px] text-primary/80">{FREE_SENDS_PER_MONTH} emails free every month. No card required.</p>
    </section>
  );
}
