import { useEffect } from "react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { CHANGE_KIND_LABEL, CHANGELOG, CHANGELOG_HERO, type ChangeKind, type ChangelogEntry } from "@/content/marketing/changelog";
import { cn } from "@/lib/utils";

const KIND_CLASS: Record<ChangeKind, string> = {
  new: "bg-primary/12 text-primary",
  improved: "bg-foreground/[0.07] text-foreground",
};

const parse = (iso: string) => new Date(`${iso}T00:00:00`);
const monthLabel = (iso: string) => new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(parse(iso));
const dayLabel = (iso: string) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(parse(iso));

/** Entries grouped by month, keeping the newest-first order. */
function byMonth(entries: ReadonlyArray<ChangelogEntry>) {
  const groups: { month: string; entries: ChangelogEntry[] }[] = [];
  for (const entry of entries) {
    const month = monthLabel(entry.date);
    const last = groups[groups.length - 1];
    if (last?.month === month) last.entries.push(entry);
    else groups.push({ month, entries: [entry] });
  }
  return groups;
}

function Points({ items, dot }: { items: ReadonlyArray<string>; dot: string }) {
  return (
    <ul className="mt-2 space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-foreground/85">
          <span aria-hidden className={cn("mt-[10px] h-1.5 w-1.5 shrink-0 rounded-full", dot)} />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Entry({ entry }: { entry: ChangelogEntry }) {
  return (
    <article id={entry.date} className="grid gap-3 py-9 md:grid-cols-[120px_1fr] md:gap-10" data-testid="changelog-entry">
      <time dateTime={entry.date} className="text-[13.5px] text-muted-foreground md:pt-1">
        {dayLabel(entry.date)}
      </time>
      <div className="min-w-0">
        <span className={cn("inline-flex h-[22px] items-center rounded-full px-2.5 text-[12px] font-medium", KIND_CLASS[entry.kind])}>
          {CHANGE_KIND_LABEL[entry.kind]}
        </span>
        <h3 className="mt-3 text-[24px] font-normal leading-snug tracking-[-0.02em]">{entry.title}</h3>
        <p className="mt-2 text-pretty text-[16px] leading-relaxed text-muted-foreground">{entry.summary}</p>
        {entry.highlights && (
          <div className="mt-3">
            <Points items={entry.highlights} dot="bg-primary" />
          </div>
        )}
        {entry.fixes && (
          <div className="mt-5">
            <p className="text-[13px] font-medium text-muted-foreground">Fixed</p>
            <Points items={entry.fixes} dot="bg-muted-foreground/50" />
          </div>
        )}
      </div>
    </article>
  );
}

export default function Changelog() {
  useEffect(() => {
    document.title = "What's new · Mailvoidr";
  }, []);

  return (
    <MarketingLayout immersive>
      <section data-testid="changelog-hero" className="px-5 pb-12 pt-[138px] md:px-10 md:pb-16 md:pt-[154px]">
        <div className="mx-auto max-w-[900px] text-center">
          <RevealText as="h1" onMount className="text-balance text-[clamp(2.6rem,5.4vw,4.6rem)] font-normal leading-[1.04] tracking-[-0.04em]" text={CHANGELOG_HERO.title} />
          <p className="mx-auto mt-6 max-w-[34rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">{CHANGELOG_HERO.subtitle}</p>
        </div>
      </section>

      <section className="px-5 pb-20 md:px-10 md:pb-28">
        <div className="mx-auto max-w-[860px]">
          {byMonth(CHANGELOG).map((group) => (
            <Reveal key={group.month} className="mt-10 first:mt-0">
              <h2 className="border-b border-border pb-3 text-[13px] font-medium text-muted-foreground">{group.month}</h2>
              <div className="divide-y divide-foreground/[0.06]">
                {group.entries.map((entry) => (
                  <Entry key={entry.date} entry={entry} />
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <ClosingCta testId="changelog-cta" title="Try the latest yourself" />
    </MarketingLayout>
  );
}
