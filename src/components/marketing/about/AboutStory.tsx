import { useRef } from "react";
import { RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";
import { useInView } from "@/components/marketing/landing/useInView";
import { ABOUT_STORY } from "@/content/marketing/about";
import { cn } from "@/lib/utils";

const H2 = "font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]";
const rise = (on: boolean) => cn("transition-[opacity,transform] duration-700 ease-out", on ? "opacity-100" : "translate-y-3 opacity-0");
const wait = (ms: number) => ({ transitionDelay: `${ms}ms` });

/** Four dashed lines, one from the middle of each tool, meeting at the answer below. */
function Converge({ on }: { on: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 60"
      preserveAspectRatio="none"
      className="hidden h-20 w-full text-primary/60 transition-[clip-path] duration-1000 ease-out lg:block"
      style={{ clipPath: on ? "inset(0 0 0 0)" : "inset(0 0 100% 0)", ...wait(900) }}
    >
      {[12.5, 37.5, 62.5, 87.5].map((x) => (
        <path
          key={x}
          d={`M${x},0 C${x},40 50,20 50,60`}
          fill="none"
          stroke="currentColor"
          strokeDasharray="3 4"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

function Tools({ on }: { on: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {ABOUT_STORY.tools.map((tool, i) => (
        <li key={tool.name} className={cn("rounded-xl border border-dashed border-white/15 p-5", rise(on))} style={wait(150 + i * 140)}>
          <p className="text-[13px] text-white/45">{tool.name}</p>
          <p className="mt-3 text-[15.5px] leading-snug text-white/85">{tool.answer}</p>
        </li>
      ))}
    </ul>
  );
}

function Answer({ on }: { on: boolean }) {
  return (
    <div className={cn("mt-3 rounded-xl border border-primary/40 bg-[#161616] p-6 md:p-8 lg:mt-0", rise(on))} style={wait(1500)}>
      <p className="text-[13px] text-primary">MailVoidr</p>
      <p className="mt-2 font-sora text-[clamp(1.5rem,2.4vw,2.1rem)] font-medium leading-tight tracking-[-0.035em]">{ABOUT_STORY.answer}</p>
      <ol className="mt-8 grid gap-y-5 sm:grid-cols-4">
        {ABOUT_STORY.timeline.map((step, i) => (
          <li key={step.event} className={cn("relative pl-6 sm:pl-0 sm:pt-6", rise(on))} style={wait(1800 + i * 180)}>
            {i < ABOUT_STORY.timeline.length - 1 ? (
              <span aria-hidden className="absolute -bottom-5 left-1 top-2 w-px bg-primary/30 sm:bottom-auto sm:left-0 sm:top-1 sm:h-px sm:w-full" />
            ) : null}
            <span aria-hidden className="absolute left-0 top-1.5 h-[9px] w-[9px] rounded-full bg-primary sm:top-0" />
            <p className="text-[15px] font-medium">{step.event}</p>
            <p className="mt-1 text-[13px] text-white/55">{step.note}</p>
            <p className="mt-1 font-code text-[12px] text-white/45">{step.time}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function AboutStory() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { threshold: 0.2 });

  return (
    <section data-testid="about-why" className="relative px-5 py-20 text-white md:px-10 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel>{ABOUT_STORY.eyebrow}</SectionLabel>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <h2 className={H2}>
            {ABOUT_STORY.title.map((line, i) => (
              <RevealText key={line} as="span" delay={i * 0.12} className="block" text={line} />
            ))}
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-white/55 lg:justify-self-end">{ABOUT_STORY.body}</p>
        </div>
        <div ref={ref} className="mt-14">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <p className="text-[18px] font-medium tracking-[-0.01em]">“{ABOUT_STORY.question}”</p>
            <p className="text-[13px] text-white/45">Example email</p>
          </div>
          <Tools on={on} />
          <Converge on={on} />
          <Answer on={on} />
        </div>
      </div>
    </section>
  );
}
