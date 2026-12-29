import { TRAY } from "@/components/avara/styles";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
import type { Comparison } from "@/content/marketing/compare";
import { cn } from "@/lib/utils";

/** What people get with us that made them look for an alternative. */
export function CompareStrengths({ comparison }: { comparison: Comparison }) {
  return (
    <section data-testid="compare-strengths" className="px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-[980px]">
        <SectionHeading title="Why pick Mailvoidr" />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {comparison.strengths.map(({ title, body }) => (
            <li key={title} className={cn(TRAY, "p-6 md:p-8")}>
              <h3 className="text-[17px] font-medium tracking-tight">{title}</h3>
              <p className="mt-2.5 text-pretty text-[14.5px] leading-relaxed text-muted-foreground">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
