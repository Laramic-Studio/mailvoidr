import { useRef } from "react";
import { StatusPill } from "@/components/avara/StatusPill";
import { TRAY } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import { useInView } from "../useInView";

const FACTS = [["To", "All subscribers"], ["Subject", "Three things we made this month"]] as const;

/** A newsletter going out, as the dashboard shows it. */
export function NewsletterPreview() {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, { threshold: 0.4 });
  return (
    <div ref={ref} className={cn(TRAY, "mx-auto h-[340px] max-w-[460px] p-5")}>
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-[15px] font-medium tracking-tight">December newsletter</p>
        <StatusPill status="sending" label="Sending" tone="success" />
      </div>
      <dl className="mt-4 space-y-2 text-[13px]">
        {FACTS.map(([name, value]) => (
          <div key={name} className="flex gap-3">
            <dt className="w-14 shrink-0 text-muted-foreground">{name}</dt>
            <dd className="truncate">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-foreground/[0.07]">
        <div className={cn("h-full rounded-full bg-primary transition-[width] duration-[2600ms] ease-[cubic-bezier(0.65,0,0.35,1)]", on ? "w-[76%]" : "w-0")} />
      </div>
      <p className="mt-2.5 text-[12.5px] tabular-nums text-muted-foreground">142 of 186 people have it</p>
      <div className="mt-5 border-t border-border/60 pt-5">
        <p className="text-[17px] font-medium tracking-tight">Hello Ada,</p>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">We have been busy. Here are three new things, and one favour to ask.</p>
      </div>
    </div>
  );
}
