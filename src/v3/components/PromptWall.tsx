import { useState } from "react";
import { cn } from "@/lib/utils";
import { PROMPTS } from "../content";
import { CopyIcon, Rise, useCopy } from "./ui";

/** Things people actually type. Click one to take it with you. */
export function PromptWall() {
  const [hot, setHot] = useState(0);
  const { copied, copy } = useCopy();
  return (
    <section className="on-paper bg-paper py-24 text-ink md:py-40">
      <div className="wrap">
        <Rise className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="d3 max-w-[20ch]">Say it the way you'd say it to a person</h2>
          <p className="text-[15px] text-ink/65">Click any line to copy it</p>
        </Rise>
        <ul className="mt-12 md:mt-16" onMouseLeave={() => setHot(-1)}>
          {PROMPTS.map((q, i) => {
            const on = hot === i;
            const done = copied === q.text;
            return (
              <li key={q.text}>
                <button
                  type="button"
                  onClick={() => copy(q.text)}
                  onMouseEnter={() => setHot(i)}
                  onFocus={() => setHot(i)}
                  className="group flex w-full flex-col gap-2 py-2.5 text-left md:flex-row md:items-center md:justify-between md:gap-10"
                >
                  <span
                    className={cn(
                      "text-[clamp(1.75rem,4.3vw,4.25rem)] font-[560] leading-[1.04] tracking-[-0.042em] transition-colors duration-300",
                      on ? "text-ink" : "md:text-ink/25",
                    )}
                  >
                    {q.text}
                  </span>
                  <span className={cn("flex shrink-0 items-center gap-3 text-[13px] transition-opacity duration-300", on ? "opacity-100" : "md:opacity-0")}>
                    <span className="flex flex-wrap gap-x-3 md:flex-col md:items-end">
                      {q.tools.map((t) => (
                        <code key={t} className="text-[#14694a]">
                          {t}
                        </code>
                      ))}
                    </span>
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink text-mint max-md:hidden">
                      <CopyIcon done={done} />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <span aria-live="polite" className="sr-only">
          {copied ? "Copied" : ""}
        </span>
      </div>
    </section>
  );
}
