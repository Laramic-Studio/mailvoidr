import { useRef } from "react";
import { TRAY } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import { CardUnderlay } from "../CardUnderlay";
import { useInView } from "../useInView";
import type { Tile } from "./tiles";

/** One feature: what it is, one sentence, and a small moving picture of it. */
export function FeatureTile({ tile: { title, body, icon, plan, wide, Art } }: { tile: Tile }) {
  const ref = useRef<HTMLElement>(null);
  const on = useInView(ref, { threshold: 0.35 });
  return (
    <article ref={ref} className={cn(TRAY, "relative flex h-full w-full flex-col gap-8 overflow-hidden p-6 sm:p-7", wide && "md:grid md:grid-cols-2 md:items-center")}>
      <CardUnderlay icon={icon} corner={wide ? "bottom-left" : "top-right"} />
      <div className="relative">
        <h3 className="text-[19px] font-medium tracking-[-0.02em]">{title}</h3>
        <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">{body}</p>
        {plan && <p className="mt-3 text-[12.5px] text-muted-foreground">On {plan}</p>}
      </div>
      <div aria-hidden className="relative mt-auto md:my-auto">
        <Art on={on} />
      </div>
    </article>
  );
}
