import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { RevealText } from "./RevealText";

/** Eyebrow chip used at the top of immersive marketing pages. */
export function Eyebrow({ children, tone = "ok" }: { children: ReactNode; tone?: "ok" | "bad" }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-3 py-1 font-code text-[11px] uppercase tracking-[0.16em] text-white/55 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
      <span className={cn("h-1.5 w-1.5 rounded-full", tone === "ok" ? "bg-primary" : "bg-destructive")} /> {children}
    </span>
  );
}

/**
 * Two-column hero for secondary marketing pages: copy on the left,
 * a page-specific visual on the right (stacks on small screens).
 */
export function PageHero({
  eyebrow,
  title,
  muted,
  subtitle,
  actions,
  visual,
  testId,
  className,
}: {
  eyebrow: ReactNode;
  title: string;
  muted?: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  visual?: ReactNode;
  testId?: string;
  className?: string;
}) {
  return (
    <section data-testid={testId} className={cn("relative overflow-x-clip px-5 pb-20 pt-36 text-white md:px-10 md:pt-44", className)}>
      <div aria-hidden className="pointer-events-none absolute -top-32 left-[10%] h-[520px] w-[820px] rounded-full bg-primary/[0.08] blur-[140px]" />
      <div className={cn("relative mx-auto grid max-w-[1400px] gap-14", visual && "lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16")}>
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="mt-7 max-w-[15ch] font-sora text-[clamp(2.6rem,5.6vw,5.25rem)] font-medium leading-[0.98] tracking-[-0.05em]">
            <RevealText as="span" onMount delay={0.1} className="block" text={title} />
            {muted ? (
              <RevealText
                as="span"
                onMount
                delay={0.25}
                className="block"
                wordClassName={() => "bg-gradient-to-br from-[#c8ffe3] via-[#6ef0b2] to-primary bg-clip-text text-transparent"}
                text={muted}
              />
            ) : null}
          </h1>
          {subtitle ? <div className="mt-7 max-w-[36rem] text-[16px] leading-relaxed text-white/55 md:text-[17px]">{subtitle}</div> : null}
          {actions ? <div className="mt-9 flex flex-wrap items-center gap-3">{actions}</div> : null}
        </div>
        {visual ? <div className="relative">{visual}</div> : null}
      </div>
    </section>
  );
}

/** Dark glass card with a cursor-following highlight. */
export function SpotlightCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--sx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--sy", `${e.clientY - r.top}px`);
      }}
      className={cn(
        "group relative overflow-hidden rounded-[22px] bg-white/[0.025] p-7 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1",
        className,
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: "radial-gradient(360px circle at var(--sx, 50%) var(--sy, 0%), hsl(var(--primary) / 0.09), transparent 60%)" }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}
