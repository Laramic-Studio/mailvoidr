import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal, RevealText } from "./RevealText";

/** A homepage section's title, with an optional line under it. */
export function SectionHeading({ title, children, centered, className }: { title: string; children?: ReactNode; centered?: boolean; className?: string }) {
  return (
    <div className={cn(centered && "mx-auto text-center", "max-w-[680px]", className)}>
      <RevealText className="text-balance text-[clamp(2rem,3.8vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.035em]" text={title} />
      {children && (
        <Reveal delay={0.1} y={14}>
          <p className={cn("mt-4 max-w-[34rem] text-pretty text-[16px] leading-relaxed text-muted-foreground", centered && "mx-auto text-balance")}>{children}</p>
        </Reveal>
      )}
    </div>
  );
}
