import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
import type { Comparison } from "@/content/marketing/compare";

/** Common questions about switching, all open so people and search engines can read them. */
export function CompareFaq({ comparison }: { comparison: Comparison }) {
  return (
    <section data-testid="compare-faq" className="px-5 py-8 md:px-10 md:py-12">
      <div className="mx-auto max-w-[980px]">
        <SectionHeading title="Common questions" />
        <dl className="mt-10 divide-y divide-foreground/[0.06] border-t border-foreground/[0.06]">
          {comparison.faq.map(([question, answer]) => (
            <div key={question} className="grid gap-2 py-6 md:grid-cols-[0.8fr_1.2fr] md:gap-10">
              <dt className="text-[15.5px] font-medium tracking-[-0.01em]">{question}</dt>
              <dd className="text-pretty text-[14.5px] leading-relaxed text-muted-foreground">{answer}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
