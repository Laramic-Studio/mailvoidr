import { BookOpen, Code2, Megaphone, PenTool, type LucideIcon } from "lucide-react";
import { TRAY, WELL } from "@/components/avara/styles";
import { Reveal } from "@/components/marketing/landing/RevealText";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
import { CAREERS_AREAS, type CareersAreaIcon } from "@/content/marketing/careers";
import { cn } from "@/lib/utils";

const ICONS: Record<CareersAreaIcon, LucideIcon> = { code: Code2, pen: PenTool, book: BookOpen, megaphone: Megaphone };

/** The kinds of work there is, with the heading held in view beside the list. */
export function CareersAreas() {
  return (
    <section data-testid="careers-areas" className="px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading title={CAREERS_AREAS.title}>{CAREERS_AREAS.subtitle}</SectionHeading>
        </div>
        <ul className={cn(TRAY, "divide-y divide-border/50 p-2")}>
          {CAREERS_AREAS.items.map((item, i) => {
            const Icon = ICONS[item.icon];
            return (
              <li key={item.title}>
                <Reveal delay={i * 0.05} y={12}>
                  <div className="flex gap-4 px-4 py-5 sm:px-5">
                    <span className={cn(WELL, "grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground")}>
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[16px] font-medium tracking-[-0.01em]">{item.title}</h3>
                      <p className="mt-1 text-pretty text-[14.5px] leading-relaxed text-muted-foreground">{item.body}</p>
                    </div>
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
