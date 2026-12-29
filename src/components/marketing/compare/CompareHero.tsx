import type { ReactNode } from "react";
import { RevealText } from "@/components/marketing/landing/RevealText";

/** The opening of a comparison page: its title, a short answer and room for buttons. */
export function CompareHero({ title, subtitle, children }: { title: string; subtitle: string; children?: ReactNode }) {
  return (
    <section data-testid="compare-hero" className="px-5 pb-12 pt-[138px] md:px-10 md:pb-16 md:pt-[154px]">
      <div className="mx-auto max-w-[900px] text-center">
        <RevealText as="h1" onMount className="text-balance text-[clamp(2.5rem,5vw,4.2rem)] font-normal leading-[1.04] tracking-[-0.04em]" text={title} />
        <p className="mx-auto mt-6 max-w-[38rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">{subtitle}</p>
        {children && <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">{children}</div>}
      </div>
    </section>
  );
}
