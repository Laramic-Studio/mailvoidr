import { useRef } from "react";
import { Check } from "lucide-react";
import { TRAY, WELL } from "@/components/avara/styles";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
import { useInView } from "@/components/marketing/landing/useInView";
import { ABOUT_STORY } from "@/content/marketing/about";
import { cn } from "@/lib/utils";

const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";
const wait = (ms: number) => ({ transitionDelay: `${ms}ms` });

/** When the answer arrives, after the four tools have had their say. */
const ANSWER_AT = 4 * 160 + 700;

/** The four places we used to look. They fade back once one place answers. */
function Before({ on }: { on: boolean }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {ABOUT_STORY.before.map((tool, i) => (
        <li
          key={tool.name}
          className={cn(
            WELL,
            "rounded-[1.25rem] px-4 py-3.5 transition-[opacity,transform] duration-700",
            EASE,
            on ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
          )}
          style={wait(150 + i * 160)}
        >
          <p className="text-[12.5px] text-muted-foreground">{tool.name}</p>
          <p className="mt-1 text-[14.5px] leading-snug">{tool.answer}</p>
        </li>
      ))}
    </ul>
  );
}

/** One email's trip, each step lighting up in turn. */
function Steps({ on }: { on: boolean }) {
  return (
    <ol className="mt-6 grid gap-x-3 gap-y-4 sm:grid-cols-4">
      {ABOUT_STORY.steps.map((step, i) => {
        const at = ANSWER_AT + 350 + i * 320;
        const last = i === ABOUT_STORY.steps.length - 1;
        return (
          <li key={step.label} className="relative pl-9 sm:pl-0 sm:pt-10">
            {!last && (
              <span aria-hidden className="absolute bottom-[-1rem] left-[13px] top-7 w-px bg-foreground/[0.08] sm:bottom-auto sm:left-7 sm:right-[-0.75rem] sm:top-[13px] sm:h-px sm:w-auto">
                <span
                  className={cn("block h-full w-full origin-top bg-primary transition-transform duration-500 sm:origin-left", EASE, on ? "scale-100" : "scale-0")}
                  style={wait(at + 200)}
                />
              </span>
            )}
            <span
              aria-hidden
              className={cn(
                "absolute left-0 top-0 grid h-[27px] w-[27px] place-items-center rounded-full transition-colors duration-500",
                on ? "bg-primary text-primary-foreground" : "bg-foreground/[0.07] text-transparent",
              )}
              style={wait(at)}
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
            </span>
            <p className="flex items-center gap-2 text-[14.5px] font-medium">
              {step.label}
              {"paid" in step && <span className="text-[11.5px] font-normal text-muted-foreground">Lite and up</span>}
            </p>
            <p className="mt-0.5 text-[13px] text-muted-foreground">{step.note}</p>
          </li>
        );
      })}
    </ol>
  );
}

/** Why Mailvoidr exists: a question four tools couldn't answer, answered from one place. */
export function AboutStory() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { threshold: 0.3 });

  return (
    <section data-testid="about-why" className="px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading title={ABOUT_STORY.title}>{ABOUT_STORY.body}</SectionHeading>
        </div>

        <div ref={ref} className={cn(TRAY, "p-3 sm:p-4")}>
          <div className="px-2 pb-4 pt-2 sm:px-3">
            <p className="text-[12.5px] text-muted-foreground">The question</p>
            <p className="mt-1 text-[19px] tracking-[-0.01em]">“{ABOUT_STORY.question}”</p>
          </div>

          <div className={cn("transition-opacity duration-700", on ? "opacity-45" : "opacity-100")} style={wait(ANSWER_AT)}>
            <Before on={on} />
          </div>

          <div
            className={cn(
              "mt-2 rounded-[1.25rem] px-4 py-5 ring-1 ring-primary/25 transition-[opacity,transform] duration-700 sm:px-5",
              EASE,
              on ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
            )}
            style={wait(ANSWER_AT)}
          >
            <p className="text-[12.5px] text-primary">{ABOUT_STORY.answerLabel}</p>
            <p className="mt-1 text-[clamp(1.35rem,2.2vw,1.75rem)] leading-tight tracking-[-0.03em]">{ABOUT_STORY.answer}</p>
            <Steps on={on} />
          </div>
          <p className="px-3 pb-1 pt-3 text-[12px] text-muted-foreground">{ABOUT_STORY.footnote}</p>
        </div>
      </div>
    </section>
  );
}
