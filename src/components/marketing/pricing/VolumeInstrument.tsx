import { useMemo, type ReactNode } from "react";
import { motion } from "framer-motion";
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
      className={cn("relative mt-8 grid gap-px overflow-hidden rounded-2xl bg-white/[0.06]", cells.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}
    >
      {cells.map((c) => (
        <div key={c.label} className="bg-[#0b0b0b] px-5 py-4">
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

function Segmented<T extends string>({
  id,
  value,
  options,
  onChange,
}: {
  id: string;
  value: T;
  options: { value: T; label: ReactNode; testId: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" className="relative inline-flex rounded-full bg-white/[0.04] p-1 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            data-testid={o.testId}
            onClick={() => onChange(o.value)}
            className={cn(
              "relative z-0 rounded-full px-4 py-1.5 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50",
              on ? "text-black" : "text-white/55 hover:text-white",
            )}
          >
            {on ? (
              <motion.span
                layoutId={`seg-${id}`}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-full bg-primary shadow-[0_0_20px_hsl(var(--primary)/0.45)]"
              />
            ) : null}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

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
    <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[28px] bg-[#0a0a0a]/90 p-6 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08),0_60px_140px_-60px_rgba(62,207,142,0.45)] backdrop-blur md:p-10">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[70%] -translate-x-1/2 rounded-full bg-primary/[0.12] blur-[100px]" />

      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <Segmented
          id="currency"
          value={currency}
          onChange={onCurrency}
          options={[
            { value: "USD", label: "USD", testId: "pricing-currency-usd" },
            { value: "NGN", label: "NGN", testId: "pricing-currency-ngn" },
          ]}
        />
        <Segmented
          id="billing"
          value={annual ? "annual" : "monthly"}
          onChange={(v) => onAnnual(v === "annual")}
          options={[
            { value: "monthly", label: "Monthly", testId: "billing-toggle-monthly" },
            {
              value: "annual",
              label: (
                <>
                  Annual <span className={cn("ml-1 font-code text-[10.5px]", annual ? "text-black/70" : "text-primary")}>2 mo free</span>
                </>
              ),
              testId: "billing-toggle-annual",
            },
          ]}
        />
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
          <div data-testid="price-display" className="mt-2 font-sora text-[clamp(3rem,8vw,5.5rem)] font-medium leading-none tracking-[-0.05em] text-primary [text-shadow:0_0_50px_hsl(var(--primary)/0.35)]">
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
              className="flex-1 origin-bottom rounded-[2px] transition-[background-color,transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                height: `${h}%`,
                transitionDelay: `${Math.abs(i - lit) * 6}ms`,
                transform: i < lit ? "scaleY(1)" : "scaleY(0.55)",
                backgroundColor: i < lit ? `hsl(var(--primary) / ${0.35 + (i / BARS) * 0.65})` : "rgba(255,255,255,0.07)",
                boxShadow: i === lit - 1 ? "0 0 18px hsl(var(--primary) / 0.8)" : "none",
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
                <span className={cn("px-2 font-code text-[10px] uppercase tracking-[0.12em] transition-colors duration-500", on ? "text-primary" : "text-white/30")}>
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
        Sandbox testing and virtual inboxes are included on every plan. Only production sends affect this slider. Above a plan’s included
        quota, price includes $8 per extra 10,000 emails — always shown as a clear monthly total.
      </p>
    </div>
  );
}
