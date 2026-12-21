import { RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { TRAY, WELL } from "@/components/avara/styles";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
import { ComponentRow } from "@/components/marketing/status/ComponentRow";
import { IncidentCard } from "@/components/marketing/status/IncidentCard";
import { STATUS_HEADLINE, STATUS_INCIDENTS, STATUS_SUBTITLE } from "@/content/marketing/status";
import { useStatus } from "@/hooks/useStatus";
import { cn } from "@/lib/utils";
import type { ServiceHealth } from "@/types/status";

type PageState = ServiceHealth | "unreachable";

const DOT: Record<PageState, string> = {
  operational: "bg-primary",
  degraded: "bg-amber-500",
  down: "bg-rose-500",
  unreachable: "bg-rose-500",
  unknown: "bg-muted-foreground/50",
};

function formatCheckedAt(iso: string | null | undefined): string {
  if (!iso) return "Checking…";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}

/** A dot that beats while everything works, and turns amber or red when it doesn't. */
function Beacon({ state }: { state: PageState }) {
  return (
    <span aria-hidden className="relative grid h-14 w-14 place-items-center">
      {state === "operational" && <span className="absolute inset-2 animate-ping rounded-full bg-primary/25 [animation-duration:2.2s]" />}
      <span className={cn(WELL, "absolute inset-0 rounded-full")} />
      <span className={cn("relative h-5 w-5 rounded-full transition-colors duration-700", DOT[state])} />
    </span>
  );
}

function LoadingRows() {
  return (
    <div className={cn(TRAY, "space-y-6 p-6")} aria-hidden>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="space-y-3">
          <div className="h-4 w-40 animate-pulse rounded-full bg-foreground/[0.07]" />
          <div className="h-8 w-full animate-pulse rounded-md bg-foreground/[0.05]" />
        </div>
      ))}
    </div>
  );
}

export default function Status() {
  const { data, isLoading, isError, refetch, isFetching } = useStatus();
  const state: PageState = isLoading ? "unknown" : isError || !data ? "unreachable" : data.status;

  useEffect(() => {
    document.title = "Status · Mailvoidr";
  }, []);

  return (
    <MarketingLayout immersive>
      <section data-testid="status-hero" className="px-5 pb-12 pt-[138px] md:px-10 md:pb-16 md:pt-[154px]">
        <div className="mx-auto flex max-w-[900px] flex-col items-center text-center">
          <Beacon state={state} />
          <RevealText
            key={state}
            as="h1"
            onMount
            className="mt-8 text-balance text-[clamp(2.4rem,5vw,4.2rem)] font-normal leading-[1.04] tracking-[-0.04em]"
            text={STATUS_HEADLINE[state]}
          />
          <p className="mx-auto mt-6 max-w-[36rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">
            {state === "unreachable" ? STATUS_SUBTITLE.unreachable : STATUS_SUBTITLE.normal}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 text-[13px] text-muted-foreground">
            <span>Last checked {formatCheckedAt(data?.checked_at)}</span>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground/[0.06] px-4 text-foreground outline-none transition-colors hover:bg-foreground/[0.1] focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} /> Refresh
            </button>
          </div>
        </div>
      </section>

      <section className="px-5 pb-16 md:px-10 md:pb-24">
        <div className="mx-auto max-w-[860px]">
          {data && data.active_incidents.length > 0 && (
            <div className="mb-12">
              <SectionHeading title={STATUS_INCIDENTS.activeTitle} />
              <div className="mt-6 space-y-4">
                {data.active_incidents.map((incident) => (
                  <IncidentCard key={incident.id} incident={incident} components={data.components} />
                ))}
              </div>
            </div>
          )}

          {isLoading ? (
            <LoadingRows />
          ) : data ? (
            <Reveal>
              <ul className={cn(TRAY, "divide-y divide-foreground/[0.06] p-1")}>
                {data.components.map((component) => (
                  <ComponentRow key={component.id} component={component} />
                ))}
              </ul>
            </Reveal>
          ) : null}

          {data && (
            <div className="mt-16 md:mt-20">
              <SectionHeading title={STATUS_INCIDENTS.pastTitle} />
              <div className="mt-6 space-y-4">
                {data.past_incidents.length === 0 ? (
                  <div className={cn(TRAY, "p-6 text-[14.5px] text-muted-foreground")}>{STATUS_INCIDENTS.empty}</div>
                ) : (
                  data.past_incidents.map((incident) => <IncidentCard key={incident.id} incident={incident} components={data.components} />)
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      <ClosingCta
        testId="status-cta"
        title="Something not working for you?"
        primary={{ to: "/contact", label: "Tell us" }}
        secondary={{ to: "/docs", label: "Read the guides" }}
        note="We reply by email within one working day."
      />
    </MarketingLayout>
  );
}
