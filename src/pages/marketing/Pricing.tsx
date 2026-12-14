import { Fragment, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, Minus, Plus } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { FinalCta } from "@/components/marketing/landing/FinalCta";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { VolumeInstrument } from "@/components/marketing/pricing/VolumeInstrument";
import { NairaCompare } from "@/components/marketing/pricing/NairaCompare";
import { usePlans } from "@/hooks/usePlans";
import { cn } from "@/lib/utils";
import { billingPathFromIntent, writeBillingIntent } from "@/lib/billing-intent";
import {
  billingPriceIsCustom,
  billingPriceIsFree,
  formatBillingPrice,
  readPricingCurrency,
  writePricingCurrency,
} from "@/lib/billing-display";
import type { BillingPlan, PricingCurrency } from "@/types";
import {
  DEFAULT_VOLUME_STEP_INDEX,
  formatVolumeLabel,
  PRICING_COMPARE,
  PRICING_FAQ,
  PRICING_HERO,
  PRICING_TIERS,
  VOLUME_STEPS,
} from "@/content/marketing/pricing";

const FEATURES_BY_SLUG = Object.fromEntries(PRICING_TIERS.map((tier) => [tier.slug, tier.features]));
const INCLUDED_BY_SLUG = Object.fromEntries(PRICING_TIERS.map((tier) => [tier.slug, tier.includedEmails]));
const NAME_BY_SLUG = Object.fromEntries(PRICING_TIERS.map((tier) => [tier.slug, tier.name]));

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-white/[0.08]">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="group flex w-full items-center justify-between gap-6 py-6 text-left outline-none focus-visible:text-primary"
      >
        <span className={cn("text-[16px] font-medium tracking-[-0.01em] transition-colors md:text-[17px]", open ? "text-white" : "text-white/75 group-hover:text-white")}>
          {q}
        </span>
        <span
          className={cn(
            "grid h-8 w-8 shrink-0 place-items-center rounded-full transition-all duration-500",
            open ? "rotate-180 bg-primary text-black" : "bg-white/[0.05] text-white/60 group-hover:bg-white/10",
          )}
        >
          {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </span>
      </button>
      <div className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <p className="min-h-0 overflow-hidden pb-6 pr-12 text-[14.5px] leading-relaxed text-white/50">{a}</p>
      </div>
    </div>
  );
}

export default function Pricing() {
  useScrollTriggerRefresh();
  const [annual, setAnnual] = useState(false);
  const [stepIndex, setStepIndex] = useState(DEFAULT_VOLUME_STEP_INDEX);
  const [currency, setCurrency] = useState<PricingCurrency>(() => readPricingCurrency());
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const volume = VOLUME_STEPS[stepIndex];
  const { data, isLoading } = usePlans(currency, volume);

  const activeSlug = data?.quote?.tier_slug;
  const quotePrice = data?.quote?.price;
  const plans = data?.plans ?? [];

  const priceLabel = useMemo(() => (isLoading ? "…" : formatBillingPrice(quotePrice, annual)), [isLoading, quotePrice, annual]);
  const priceSuffix =
    !isLoading && quotePrice && !billingPriceIsCustom(quotePrice) && !billingPriceIsFree(quotePrice) ? (annual ? "yr" : "mo") : null;

  function handleCurrencyPreview(next: PricingCurrency) {
    setCurrency(next);
    writePricingCurrency(next);
  }

  function planCta(plan: { slug: string; price: BillingPlan["price"] }, active: boolean, includedEmails: number) {
    if (billingPriceIsCustom(plan.price)) return { to: "/contact", label: "Contact sales" };
    if (billingPriceIsFree(plan.price)) return { to: "/register", label: "Start free" };
    // Non-active cards subscribe at that plan's included volume so checkout matches the tier.
    const ctaVolume = active ? volume : includedEmails;
    const intent = { volume: ctaVolume, annual };
    writeBillingIntent(intent);
    return { to: billingPathFromIntent(intent), label: "Get started" };
  }

  const cards = plans.length
    ? plans
    : PRICING_TIERS.map((tier) => ({
        id: tier.slug,
        slug: tier.slug,
        name: tier.name,
        description: tier.blurb,
        included_emails: tier.includedEmails,
        limits: null,
        popular: Boolean(tier.popular),
        price: {
          currency,
          amount: tier.priceMonthly,
          amount_minor: null,
          formatted: tier.priceMonthly === null ? "Custom" : `$${tier.priceMonthly}`,
          usd_amount: tier.priceMonthly,
        },
        quoted: false,
      }));

  return (
    <MarketingLayout immersive>
      {/* Hero + instrument */}
      <section data-testid="pricing-hero" className="relative overflow-x-clip px-5 pb-16 pt-36 text-white md:px-10 md:pt-44">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[1100px] -translate-x-1/2 rounded-full bg-primary/[0.08] blur-[140px]" />
        <div className="relative mx-auto max-w-[1400px] text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-3 py-1 font-code text-[11px] uppercase tracking-[0.16em] text-white/55 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {PRICING_HERO.eyebrow}
          </span>
          <RevealText
            as="h1"
            onMount
            delay={0.1}
            className="mx-auto mt-7 max-w-[16ch] font-sora text-[clamp(2.6rem,6vw,5.5rem)] font-medium leading-[0.98] tracking-[-0.05em]"
            text={PRICING_HERO.title}
          />
          <p className="mx-auto mt-6 max-w-[36rem] text-[16px] leading-relaxed text-white/55 md:text-[17px]">{PRICING_HERO.subtitle}</p>
        </div>

        <Reveal delay={0.2} className="relative mt-14">
          <VolumeInstrument
            stepIndex={stepIndex}
            onStepChange={setStepIndex}
            currency={currency}
            onCurrency={handleCurrencyPreview}
            annual={annual}
            onAnnual={setAnnual}
            priceLabel={priceLabel}
            priceSuffix={priceSuffix}
            tierName={activeSlug ? NAME_BY_SLUG[activeSlug] ?? null : null}
            quotePrice={isLoading ? null : quotePrice ?? null}
          />
        </Reveal>
      </section>

      {/* Plans */}
      <section data-testid="pricing-plans" className="relative px-5 pb-28 pt-8 text-white md:px-10">
        <div className="mx-auto grid max-w-[1400px] gap-3 md:grid-cols-2 lg:grid-cols-5">
          {cards.map((plan, i) => {
            const active = plan.slug === activeSlug;
            const features = FEATURES_BY_SLUG[plan.slug] ?? [];
            const includedEmails = plan.included_emails ?? INCLUDED_BY_SLUG[plan.slug] ?? 0;
            const displayPrice = isLoading && plans.length === 0 ? "…" : formatBillingPrice(plan.price, annual);
            const isCustom = billingPriceIsCustom(plan.price);
            const isFree = billingPriceIsFree(plan.price);
            const cta = planCta(plan as BillingPlan, active, includedEmails);
            const highlight = active || (plan.popular && !activeSlug);

            return (
              <Reveal key={plan.slug} delay={0.05 * i} className="h-full">
                <div
                  data-testid={`plan-${plan.slug}`}
                  onMouseMove={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    e.currentTarget.style.setProperty("--sx", `${e.clientX - r.left}px`);
                    e.currentTarget.style.setProperty("--sy", `${e.clientY - r.top}px`);
                  }}
                  className={cn(
                    "group relative flex h-full flex-col rounded-[22px] p-6 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    active ? "lg:-translate-y-2" : "hover:-translate-y-1",
                  )}
                >
                  {/* card surface */}
                  <div aria-hidden className="absolute inset-0 rounded-[22px] bg-white/[0.025] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-[22px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    style={{ background: "radial-gradient(320px circle at var(--sx, 50%) var(--sy, 0%), rgba(255,255,255,0.06), transparent 60%)" }}
                  />
                  {active ? (
                    <motion.div
                      layoutId="active-plan"
                      transition={{ type: "spring", stiffness: 260, damping: 30 }}
                      aria-hidden
                      className="price-active absolute inset-0 rounded-[22px]"
                    />
                  ) : null}

                  <div className="relative flex items-center justify-between gap-2">
                    <h3 className="font-sora text-[19px] font-medium tracking-[-0.02em]">{plan.name}</h3>
                    {active ? (
                      <span className="rounded-full bg-primary px-2 py-0.5 font-code text-[9.5px] uppercase tracking-wider text-black">Your volume</span>
                    ) : plan.popular ? (
                      <span className="rounded-full bg-primary/15 px-2 py-0.5 font-code text-[9.5px] uppercase tracking-wider text-primary">Recommended</span>
                    ) : null}
                  </div>
                  <p className="relative mt-1.5 min-h-[2.6rem] text-[13px] leading-snug text-white/45">{plan.description}</p>

                  <div className="relative mt-6 flex items-baseline gap-1">
                    <span className={cn("font-sora text-[40px] font-medium leading-none tracking-[-0.04em]", highlight ? "text-white" : "text-white/90")}>
                      {isCustom ? "Custom" : displayPrice}
                    </span>
                    {!isCustom && !isFree ? <span className="text-[13px] text-white/40">/{annual ? "yr" : "mo"}</span> : null}
                  </div>
                  <p className="relative mt-2 font-code text-[10.5px] text-white/40">
                    {active ? `${formatVolumeLabel(volume)} selected` : `${formatVolumeLabel(includedEmails)} included`}
                  </p>

                  <Link
                    to={cta.to}
                    data-testid={`plan-cta-${plan.slug}`}
                    onClick={() => {
                      if (!isCustom && !isFree) writeBillingIntent({ volume: active ? volume : includedEmails, annual });
                    }}
                    className={cn(
                      "relative mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full text-[14px] font-medium transition-all duration-300",
                      highlight
                        ? "bg-primary text-black shadow-[0_0_30px_-4px_hsl(var(--primary)/0.6)] hover:shadow-[0_0_40px_-2px_hsl(var(--primary)/0.8)]"
                        : "bg-white/[0.06] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] hover:bg-white/[0.1]",
                    )}
                  >
                    {cta.label}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </Link>

                  <div className="relative my-6 h-px bg-white/[0.07]" />
                  <ul className="relative flex-1 space-y-2.5 text-[13px] text-white/65">
                    {features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <NairaCompare />

      {/* Compare */}
      <section data-testid="pricing-compare" className="relative px-5 py-24 text-white md:px-10">
        <div className="mx-auto max-w-[1400px]">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <RevealText
              as="h2"
              className="max-w-[14ch] font-sora text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.045em]"
              text="Every plan, side by side."
            />
            <p className="max-w-sm text-[15px] leading-relaxed text-white/50">Sandbox, virtual inboxes and domain verification are on every plan, Free included.</p>
          </div>

          <Reveal className="mt-12 overflow-x-auto rounded-[22px] bg-white/[0.02] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
            <table className="w-full min-w-[860px] text-[13.5px]">
              <thead>
                <tr className="border-b border-white/[0.08]">
                  <th className="w-[28%] p-5 text-left font-code text-[10.5px] font-normal uppercase tracking-[0.16em] text-white/35">Features</th>
                  {PRICING_TIERS.map((p) => (
                    <th
                      key={p.slug}
                      className={cn(
                        "p-5 text-left font-sora text-[15px] font-medium transition-colors duration-500",
                        p.slug === activeSlug ? "text-primary" : "text-white",
                      )}
                    >
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PRICING_COMPARE.map((g) => (
                  <Fragment key={g.group}>
                    <tr>
                      <td colSpan={6} className="px-5 pb-2 pt-7 font-code text-[10.5px] uppercase tracking-[0.16em] text-primary/80">
                        {g.group}
                      </td>
                    </tr>
                    {g.rows.map((row) => (
                      <tr key={row[0]} className="border-b border-white/[0.05] transition-colors last:border-0 hover:bg-white/[0.02]">
                        {row.map((cell, j) => {
                          const col = PRICING_TIERS[j - 1];
                          const isActiveCol = j > 0 && col?.slug === activeSlug;
                          return (
                            <td
                              key={`${row[0]}-${j}`}
                              className={cn(
                                "px-5 py-3.5 transition-colors duration-500",
                                j === 0 ? "text-white/55" : "text-white/85",
                                isActiveCol && "bg-primary/[0.05]",
                              )}
                            >
                              {cell === true ? (
                                <Check className="h-4 w-4 text-primary" />
                              ) : cell === false ? (
                                <span className="block h-px w-3 bg-white/20" aria-label="Not included" />
                              ) : (
                                cell
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section data-testid="pricing-faq" className="relative px-5 py-24 text-white md:px-10">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <div className="lg:sticky lg:top-32">
              <RevealText
                as="h2"
                className="max-w-[10ch] font-sora text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.045em]"
                text="Questions, answered."
              />
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/50">
                Something else on your mind?{" "}
                <Link to="/contact" className="text-primary underline-offset-4 hover:underline">
                  Talk to us
                </Link>
                .
              </p>
            </div>
          </div>
          <div className="border-t border-white/[0.08]">
            {PRICING_FAQ.map(([q, a], i) => (
              <FaqItem key={q} q={q} a={a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
            ))}
          </div>
        </div>
      </section>

      <FinalCta
        title="Start free. Pay when you grow."
        body="The free plan includes 3,000 production sends a month, a sandbox inbox and virtual inboxes."
        testId="pricing-cta"
      />
    </MarketingLayout>
  );
}
