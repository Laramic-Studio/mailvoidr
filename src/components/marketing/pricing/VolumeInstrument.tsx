import { useMemo } from "react";
import { PricingToggles } from "./PricingToggles";
import { AnimatedNumber } from "@/components/AnimatedNumber";
import { VolumeStepSlider } from "@/components/billing/VolumeStepSlider";
import { cn } from "@/lib/utils";
import { DOLLAR_BILLED_RATES, ENTERPRISE_VOLUME_THRESHOLD, formatVolumeLabel, PRICING_TIERS, tierForVolume, VOLUME_STEPS } from "@/content/marketing/pricing";
import type { BillingPlanPrice, PricingCurrency } from "@/types";

const money = (n: number, currency: string) =>
  currency === "NGN" ? `₦${Math.round(n).toLocaleString("en-US")}` : `$${n < 10 ? n.toFixed(2) : Math.round(n).toLocaleString("en-US")}`;

/** Per-1,000 cost, the dollar list price, and (in Naira) what the same plan costs billed in dollars. */
function CostReadout({ volume, price }: { volume: number; price: BillingPlanPrice | null }) {
  const amount = price?.amount ?? null;
  const usd = price?.usd_amount ?? null;
  const custom = price !== null && amount === null;
  const free = amount === 0;
  const cells: { label: string; value: string; muted?: boolean }[] = [
    {
      label: "Per 1,000 emails",
      value: !price ? "…" : custom ? "On request" : free ? "Free" : money((amount as number) / (volume / 1000), price.currency),
    },
    { label: "List price", value: !price ? "…" : custom ? "On request" : usd === null ? "…" : `$${usd.toLocaleString("en-US")} / mo` },
  ];
  if (price?.currency === "NGN") {
    cells.push({
      label: "Same plan, billed in dollars",
      value: custom ? "On request" : free || usd === null ? "Not needed" : `≈ ${money(usd * DOLLAR_BILLED_RATES[0], "NGN")} / mo`,
      muted: true,
    });
  }
  return (
    <dl
      data-testid="cost-readout"
      className={cn("relative mt-8 grid gap-px overflow-hidden rounded-lg border border-[#2b2b2b] bg-[#2b2b2b]", cells.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}
    >
      {cells.map((c) => (
        <div key={c.label} className="bg-[#121212] px-5 py-4">
          <dt className="font-code text-[10px] uppercase tracking-[0.14em] text-white/40">{c.label}</dt>
          <dd className={cn("mt-1.5 font-sora text-[20px] font-medium tracking-[-0.03em]", c.muted ? "text-white/45" : "text-white")}>{c.value}</dd>
        </div>
      ))}
    </dl>
  );
}

const BARS = 56;

/** Remount the counter when units change (K → M+, $ → ₦) so it never tweens across them. */
const unitKey = (label: string) => label.replace(/[\d.,]/g, "");
const LAST = VOLUME_STEPS.length - 1;

export function VolumeInstrument({
  stepIndex,
  onStepChange,
  currency,
  onCurrency,
  annual,
  onAnnual,
  priceLabel,
  priceSuffix,
  tierName,
  quotePrice = null,
}: {
  stepIndex: number;
  onStepChange: (i: number) => void;
  currency: PricingCurrency;
  onCurrency: (c: PricingCurrency) => void;
  annual: boolean;
  onAnnual: (a: boolean) => void;
  priceLabel: string;
  priceSuffix: string | null;
  tierName: string | null;
  /** The live quote for this volume, monthly, in the chosen currency. */
  quotePrice?: BillingPlanPrice | null;
}) {
  const volume = VOLUME_STEPS[stepIndex];
  const fraction = stepIndex / LAST;

  // Bar heights follow a soft exponential so the meter "climbs" with volume.
  const heights = useMemo(
    () => Array.from({ length: BARS }, (_, i) => 14 + Math.pow(i / (BARS - 1), 1.6) * 86 + (i % 3 === 0 ? 4 : 0)),
    [],
  );
  const lit = Math.round(fraction * (BARS - 1)) + 1;

  // Plan bands under the meter: consecutive slider steps quoted on the same tier.
  const bands = useMemo(() => {
    const names = Object.fromEntries(PRICING_TIERS.map((t) => [t.slug, t.name]));
    const tiers = VOLUME_STEPS.map((v) => (v >= ENTERPRISE_VOLUME_THRESHOLD ? "enterprise" : tierForVolume(v)));
    const out: { slug: string; name: string; first: number; last: number }[] = [];
    tiers.forEach((slug, i) => {
      const prev = out[out.length - 1];
      if (prev && prev.slug === slug) prev.last = i;
      else out.push({ slug, name: names[slug] ?? slug, first: i, last: i });
    });
    const half = 0.5 / LAST;
    return out.map((b) => ({
      ...b,
      from: Math.max(0, b.first / LAST - half),
      to: Math.min(1, b.last / LAST + half),
    }));
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#2b2b2b] bg-[#161616] p-6 md:p-10">

      <div className="relative flex flex-wrap items-center justify-end gap-3">
        <PricingToggles id="estimate" currency={currency} onCurrency={onCurrency} annual={annual} onAnnual={onAnnual} />
      </div>

      <div className="relative mt-10 grid gap-8 md:grid-cols-2 md:items-end">
        <div>
          <div className="font-code text-[10.5px] uppercase tracking-[0.16em] text-white/40">Monthly production sends</div>
          <div data-testid="volume-display" className="mt-2 font-sora text-[clamp(3rem,8vw,5.5rem)] font-medium leading-none tracking-[-0.05em] text-white">
            <AnimatedNumber key={unitKey(formatVolumeLabel(volume))} value={formatVolumeLabel(volume)} duration={500} />
          </div>
        </div>
        <div className="md:text-right">
          <div className="font-code text-[10.5px] uppercase tracking-[0.16em] text-white/40">
            Estimated price{tierName ? <span className="ml-2 normal-case tracking-normal text-primary">· {tierName}</span> : null}
          </div>
          <div data-testid="price-display" className="mt-2 font-sora text-[clamp(3rem,8vw,5.5rem)] font-medium leading-none tracking-[-0.05em] text-primary">
            <AnimatedNumber key={unitKey(priceLabel)} value={priceLabel} duration={500} />
            {priceSuffix ? <span className="ml-1 text-[18px] font-normal tracking-normal text-white/40">/{priceSuffix}</span> : null}
          </div>
        </div>
      </div>

      <CostReadout volume={volume} price={quotePrice} />

      {/* Meter */}
      <div aria-hidden className="relative mt-10 px-2">
        <div className="flex h-24 items-end gap-[3px]">
          {heights.map((h, i) => (
            <span
              key={i}
              className="flex-1 origin-bottom rounded-[2px] transition-[background-color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                height: `${h}%`,
                transitionDelay: `${Math.abs(i - lit) * 6}ms`,
                transform: i < lit ? "scaleY(1)" : "scaleY(0.55)",
                backgroundColor: i < lit ? `hsl(var(--primary) / ${0.35 + (i / BARS) * 0.65})` : "rgba(255,255,255,0.07)",
              }}
            />
          ))}
        </div>
        <div className="relative mt-3 h-6">
          {bands.map((b) => {
            const on = stepIndex >= b.first && stepIndex <= b.last;
            return (
              <div
                key={b.slug}
                className="absolute top-0 flex h-full items-center"
                style={{ left: `${b.from * 100}%`, width: `${(b.to - b.from) * 100}%` }}
              >
                <span className={cn("h-px flex-1 transition-colors duration-500", on ? "bg-primary" : "bg-white/10")} />
                <span
                  className={cn(
                    "whitespace-nowrap px-2 font-code text-[10px] uppercase tracking-[0.12em] transition-colors duration-500",
                    // On a phone the bands are too narrow for every name: show only the current plan.
                    on ? "text-primary" : "hidden text-white/30 sm:inline",
                  )}
                >
                  {b.name}
                </span>
                <span className={cn("h-px flex-1 transition-colors duration-500", on ? "bg-primary" : "bg-white/10")} />
              </div>
            );
          })}
        </div>
      </div>

      <VolumeStepSlider className="relative mt-6" stepIndex={stepIndex} onStepChange={onStepChange} data-testid="volume-slider" />

      <p className="relative mt-6 max-w-2xl text-[12.5px] leading-relaxed text-white/40">
        Only production sends count here. Sandbox testing and virtual inboxes come with every plan.
      </p>
    </div>
  );
}
