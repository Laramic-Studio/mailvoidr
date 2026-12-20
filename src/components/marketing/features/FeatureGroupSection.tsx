import { useRef, type ComponentType } from "react";
import {
  AlarmClock,
  BarChart3,
  BellRing,
  FileText,
  FlaskConical,
  Globe,
  History,
  Inbox,
  KeyRound,
  LayoutTemplate,
  List,
  LogOut,
  MousePointerClick,
  PenLine,
  ScrollText,
  Send,
  Sparkles,
  Split,
  Users,
  type LucideIcon,
} from "lucide-react";
import { TRAY, WELL } from "@/components/avara/styles";
import type { FeatureGroup, FeatureIconName } from "@/content/marketing/features";
import { cn } from "@/lib/utils";
import { Reveal } from "../landing/RevealText";
import { SectionHeading } from "../landing/SectionHeading";
import { useInView } from "../landing/useInView";

const ICONS: Record<FeatureIconName, LucideIcon> = {
  list: List,
  form: FileText,
  pen: PenLine,
  clock: AlarmClock,
  split: Split,
  chart: BarChart3,
  door: LogOut,
  send: Send,
  flask: FlaskConical,
  inbox: Inbox,
  history: History,
  bell: BellRing,
  pointer: MousePointerClick,
  key: KeyRound,
  globe: Globe,
  layout: LayoutTemplate,
  users: Users,
  sparkles: Sparkles,
  scroll: ScrollText,
};

/**
 * One group of features: the heading and a small picture of the product stay in view on the
 * left while the list scrolls by on the right.
 */
export function FeatureGroupSection({ group, Art }: { group: FeatureGroup; Art: ComponentType<{ on: boolean }> }) {
  const artRef = useRef<HTMLDivElement>(null);
  const on = useInView(artRef, { threshold: 0.4 });

  return (
    <section id={group.id} data-testid={`features-${group.id}`} className="scroll-mt-20 px-5 py-16 md:px-10 md:py-24">
      <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading title={group.title}>{group.subtitle}</SectionHeading>
          <div ref={artRef} aria-hidden className="mt-10 hidden sm:block">
            <Art on={on} />
          </div>
        </div>

        <div>
          <ul className={cn(TRAY, "divide-y divide-border/50 p-2")}>
            {group.features.map((feature, i) => {
              const Icon = ICONS[feature.icon];
              return (
                <li key={feature.title} id={feature.id} className="scroll-mt-28">
                  <Reveal delay={Math.min(i, 4) * 0.04} y={12}>
                    <div className="flex gap-4 px-4 py-5 sm:px-5">
                      <span className={cn(WELL, "grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground")}>
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <h3 className="text-[16px] font-medium tracking-[-0.01em]">{feature.title}</h3>
                          {feature.plan && <span className="text-[12.5px] text-muted-foreground">{feature.plan}</span>}
                        </div>
                        <p className="mt-1 text-pretty text-[14.5px] leading-relaxed text-muted-foreground">{feature.body}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 px-2 text-[13px] text-muted-foreground">{group.note}</p>
        </div>
      </div>
    </section>
  );
}
