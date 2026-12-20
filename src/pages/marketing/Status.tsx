import { RefreshCw } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { TRAY, WELL } from "@/components/avara/styles";
import { StatusPill } from "@/components/avara/StatusPill";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
import { STATUS_COMPONENTS, STATUS_HERO, STATUS_INCIDENTS } from "@/content/marketing/status";
import { useHealth } from "@/hooks/useHealth";
import { cn } from "@/lib/utils";

type State = "ok" | "down" | "checking";

function formatCheckedAt(ms: number | undefined): string {
  if (!ms) return "Checking…";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" }).format(new Date(ms));
}

/** What one row says. Only the API is checked from here; the rest say so. */
function rowStatus(monitored: boolean, state: State): { status: string; label: string; tone: "success" | "error" | "neutral" } {
  if (!monitored) return { status: "unmonitored", label: "No automatic check", tone: "neutral" };
  if (state === "checking") return { status: "pending", label: "Checking…", tone: "neutral" };
  return state === "down" ? { status: "down", label: "Can't reach it", tone: "error" } : { status: "operational", label: "Working", tone: "success" };
}

/** A dot that beats while the API answers, and turns red when it doesn't. */
function Beacon({ state }: { state: State }) {
  return (
    <span aria-hidden className="relative grid h-14 w-14 place-items-center">
      {state === "ok" && <span className="absolute inset-2 animate-ping rounded-full bg-primary/25 [animation-duration:2.2s]" />}
      <span className={cn(WELL, "absolute inset-0 rounded-full")} />
      <span
        className={cn(
          "relative h-5 w-5 rounded-full transition-colors duration-700",
          state === "ok" ? "bg-primary" : state === "down" ? "bg-destructive" : "bg-muted-foreground/50",
        )}
      />
    </span>
  );
}

export default function Status() {
  const { data: apiHealthy, isLoading: healthLoading, dataUpdatedAt, isError, refetch, isFetching } = useHealth();
  const apiDown = !healthLoading && (isError || apiHealthy === false);
  const state: State = healthLoading ? "checking" : apiDown ? "down" : "ok";
  const headline = state === "checking" ? STATUS_HERO.checking : state === "down" ? STATUS_HERO.down : STATUS_HERO.up;

  return (
    <MarketingLayout immersive>
      <section data-testid="status-hero" className="px-5 pb-12 pt-[138px] md:px-10 md:pb-16 md:pt-[154px]">
        <div className="mx-auto flex max-w-[900px] flex-col items-center text-center">
          <Beacon state={state} />
          <RevealText
            key={headline}
            as="h1"
            onMount
            className="mt-8 text-balance text-[clamp(2.6rem,5.4vw,4.6rem)] font-normal leading-[1.04] tracking-[-0.04em]"
            text={headline}
          />
          <p className="mx-auto mt-6 max-w-[36rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">{STATUS_HERO.subtitle}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-[13px] text-muted-foreground">
            <span>Last checked {formatCheckedAt(dataUpdatedAt)}</span>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground/[0.06] px-4 text-foreground outline-none transition-colors hover:bg-foreground/[0.1] focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} /> Check again
            </button>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 md:px-10 md:pb-24">
        <div className="mx-auto max-w-[820px]">
          <Reveal>
            <ul className={cn(TRAY, "divide-y divide-foreground/[0.06] p-2")}>
              {STATUS_COMPONENTS.map((component) => {
                const row = rowStatus(component.monitored, state);
                return (
                  <li key={component.id} data-testid={`status-component-${component.id}`} className="flex items-center justify-between gap-4 px-4 py-4 sm:px-5">
                    <div className="min-w-0">
                      <div className="text-[15px] font-medium">{component.name}</div>
                      <div className="mt-0.5 text-[13px] text-muted-foreground">{component.desc}</div>
                    </div>
                    <StatusPill status={row.status} label={row.label} tone={row.tone} />
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <div className="mt-16 md:mt-20">
            <SectionHeading title={STATUS_INCIDENTS.title} />
            <Reveal className="mt-6">
              <div className={cn(TRAY, "p-6 text-[14.5px] text-muted-foreground")}>{STATUS_INCIDENTS.empty}</div>
            </Reveal>
          </div>
        </div>
      </section>

      <ClosingCta testId="status-cta" title="Something not working for you?" primary={{ to: "/contact", label: "Tell us" }} secondary={{ to: "/docs", label: "Read the guides" }} note="We reply by email within one working day." />
    </MarketingLayout>
  );
}
