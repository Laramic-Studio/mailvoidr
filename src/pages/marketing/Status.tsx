import { Clock, RefreshCw } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { Eyebrow } from "@/components/marketing/landing/PageHero";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { STATUS_COMPONENTS, STATUS_FOOTNOTE, STATUS_HERO, STATUS_INCIDENTS } from "@/content/marketing/status";
import { useHealth } from "@/hooks/useHealth";
import { cn } from "@/lib/utils";

function formatCheckedAt(ms: number | undefined): string {
  if (!ms) return "Checking…";
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", second: "2-digit" }).format(new Date(ms));
}

function componentStatus(
  component: (typeof STATUS_COMPONENTS)[number],
  apiDown: boolean,
  healthLoading: boolean,
): { status: string; label?: string } {
  if (!component.monitored) return { status: "unmonitored", label: "Not monitored" };
  if (healthLoading) return { status: "pending", label: "Checking…" };
  return apiDown ? { status: "down", label: "Unreachable" } : { status: "operational" };
}

/** Live probe orb: rings pulse while the API answers, red when it doesn't. */
function ProbeOrb({ state }: { state: "ok" | "down" | "checking" }) {
  const color = state === "ok" ? "hsl(var(--primary))" : state === "down" ? "hsl(var(--destructive))" : "rgba(255,255,255,0.5)";
  return (
    <div aria-hidden className="relative mx-auto h-56 w-56">
      <div className="absolute inset-0 rounded-full" style={{ background: `radial-gradient(circle, ${color} 0%, transparent 65%)`, opacity: 0.18 }} />
      {state !== "down"
        ? [0, 1, 2].map((i) => <span key={i} className="status-orb-ring absolute inset-[30%] rounded-full border" style={{ borderColor: color }} />)
        : null}
      <div className="absolute inset-[14%] rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" />
      <div className="absolute inset-[26%] rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]" />
      {state === "checking" || state === "ok" ? (
        <div
          className="status-sweep absolute inset-[14%] rounded-full"
          style={{ background: `conic-gradient(from 0deg, transparent 0deg, transparent 280deg, ${color} 360deg)`, opacity: 0.35, WebkitMask: "radial-gradient(circle, transparent 0 30%, black 31%)", mask: "radial-gradient(circle, transparent 0 30%, black 31%)" }}
        />
      ) : null}
      <div
        className="absolute inset-[38%] rounded-full transition-colors duration-700"
        style={{ background: `radial-gradient(circle at 35% 30%, #ffffffcc, ${color} 45%, #000 120%)`, boxShadow: `0 0 50px 8px ${color}` }}
      />
    </div>
  );
}

export default function Status() {
  const { data: apiHealthy, isLoading: healthLoading, dataUpdatedAt, isError, refetch, isFetching } = useHealth();
  const apiDown = !healthLoading && (isError || apiHealthy === false);
  const state = healthLoading ? "checking" : apiDown ? "down" : "ok";
  const headline = healthLoading ? "Checking the API…" : apiDown ? "API unreachable" : "API operational";

  return (
    <MarketingLayout immersive>
      <section data-testid="status-hero" className="relative overflow-x-clip px-5 pb-16 pt-32 text-center text-white md:px-10 md:pt-40">
        <ProbeOrb state={state} />
        <div className="relative mt-6">
          <Eyebrow tone={apiDown ? "bad" : "ok"}>Status</Eyebrow>
          <RevealText
            key={headline}
            as="h1"
            onMount
            className="mx-auto mt-6 max-w-[16ch] font-sora text-[clamp(2.5rem,5.5vw,4.75rem)] font-medium leading-[0.98] tracking-[-0.05em]"
            text={headline}
          />
          <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-white/55">{STATUS_HERO.subtitle}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 font-code text-[12px] text-white/45">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Last API check · {formatCheckedAt(dataUpdatedAt)}
            </span>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.05] px-3 py-1.5 text-white/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] outline-none transition-colors hover:bg-white/[0.09] hover:text-white focus-visible:ring-2 focus-visible:ring-primary/50 disabled:opacity-60"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", isFetching && "animate-spin")} /> Check again
            </button>
          </div>
        </div>
      </section>

      <section className="relative px-5 pb-28 text-white md:px-10">
        <div className="mx-auto max-w-4xl space-y-14">
          <Reveal>
            <ul className="overflow-hidden rounded-[24px] bg-white/[0.02] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
              {STATUS_COMPONENTS.map((component) => {
                const { status, label } = componentStatus(component, apiDown, healthLoading);
                const live = component.monitored;
                return (
                  <li
                    key={component.id}
                    data-testid={`status-component-${component.id}`}
                    className="flex items-center justify-between gap-4 border-b border-white/[0.06] px-6 py-5 transition-colors last:border-0 hover:bg-white/[0.02]"
                  >
                    <div className="flex items-start gap-4">
                      <span className="relative mt-1.5 flex h-2.5 w-2.5 shrink-0">
                        {live && state === "ok" ? <span className="absolute inset-0 animate-ping rounded-full bg-primary/60" /> : null}
                        <span
                          className={cn(
                            "relative h-2.5 w-2.5 rounded-full",
                            !live ? "bg-white/20" : state === "ok" ? "bg-primary" : state === "down" ? "bg-destructive" : "bg-white/50",
                          )}
                        />
                      </span>
                      <div>
                        <div className="text-[15px] font-medium text-white">{component.name}</div>
                        <div className="mt-0.5 font-code text-[11.5px] text-white/40">{component.desc}</div>
                      </div>
                    </div>
                    <StatusBadge status={status} label={label} className="shrink-0 rounded-full" />
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <div>
            <h2 className="font-sora text-[28px] font-medium tracking-[-0.03em]">{STATUS_INCIDENTS.title}</h2>
            <Reveal className="mt-5">
              <div className="flex items-center gap-4 rounded-[20px] bg-white/[0.02] p-6 text-[14.5px] text-white/50 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 font-code text-[12px] text-primary">0</span>
                {STATUS_INCIDENTS.empty}
              </div>
            </Reveal>
          </div>

          <p className="text-[13px] leading-relaxed text-white/40">{STATUS_FOOTNOTE}</p>
        </div>
      </section>
    </MarketingLayout>
  );
}
