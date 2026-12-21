import { Banknote, FlaskConical, History, MessageSquareText, type LucideIcon } from "lucide-react";
import { TRAY, WELL } from "@/components/avara/styles";
import { Reveal } from "@/components/marketing/landing/RevealText";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
import { ABOUT_VALUES, type ValueIcon } from "@/content/marketing/about";
import { cn } from "@/lib/utils";

const ICONS: Record<ValueIcon, LucideIcon> = {
  words: MessageSquareText,
  test: FlaskConical,
  trail: History,
  naira: Banknote,
};

/** The four things every change is checked against. */
export function AboutValues() {
  return (
    <section data-testid="about-values" className="px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading centered title={ABOUT_VALUES.title}>
          {ABOUT_VALUES.subtitle}
        </SectionHeading>
        <ul className="mt-12 grid gap-3 sm:grid-cols-2">
          {ABOUT_VALUES.items.map((item, i) => {
            const Icon = ICONS[item.icon];
            return (
              <li key={item.title}>
                <Reveal delay={i * 0.06} y={14} className="h-full">
                  <div className={cn(TRAY, "flex h-full flex-col p-6 sm:p-7")}>
                    <span className={cn(WELL, "grid h-10 w-10 place-items-center rounded-full text-muted-foreground")}>
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                    </span>
                    <h3 className="mt-8 text-[18px] font-medium tracking-[-0.015em]">{item.title}</h3>
                    <p className="mt-1.5 max-w-[30rem] text-pretty text-[14.5px] leading-relaxed text-muted-foreground">{item.body}</p>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
