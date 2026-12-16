import { Fragment, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Minus, Plus } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { MarketingButton, marketingButtonClass } from "@/components/marketing/MarketingButton";
import { SimpleCta } from "@/components/marketing/SimpleCta";
import { Reveal, RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";
import { useScrollTriggerRefresh } from "@/components/marketing/landing/useScrollTriggerRefresh";
import { VolumeInstrument } from "@/components/marketing/pricing/VolumeInstrument";
import { NairaCompare } from "@/components/marketing/pricing/NairaCompare";
import { PricingToggles } from "@/components/marketing/pricing/PricingToggles";
import { BillingCheck } from "@/components/marketing/pricing/BillingCheck";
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
import type { BillingPlanPrice, PricingCurrency } from "@/types";
import {
  DEFAULT_VOLUME_STEP_INDEX,
  formatVolumeLabel,
  PRICING_COMPARE,
  PRICING_ESTIMATE,
  PRICING_EXTRAS,
  PRICING_FAQ,
  PRICING_HERO,
  PRICING_TIERS,
  VOLUME_STEPS,
} from "@/content/marketing/pricing";

const TIER_BY_SLUG = Object.fromEntries(PRICING_TIERS.map((tier) => [tier.slug, tier]));
const H2 = "font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]";
const CARD = "rounded-xl border border-[#2b2b2b] bg-[#161616]";

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-[#262626]">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="group flex w-full items-center justify-between gap-6 py-5 text-left outline-none focus-visible:text-primary"
      >
        <span className={cn("text-[15.5px] font-medium tracking-[-0.01em] transition-colors", open ? "text-white" : "text-white/75 group-hover:text-white")}>
          {q}
        </span>
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-[#2b2b2b] bg-[#161616] text-white/60 transition-colors group-hover:text-white">
          {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </span>
      </button>
      <div className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <p className="min-h-0 overflow-hidden pb-5 pr-12 text-[14.5px] leading-relaxed text-white/50">{a}</p>
      </div>
    </div>
  );
}

/** Where a plan card's button goes. Paid plans check out at that plan's included volume. */
function planCta(price: BillingPlanPrice, includedEmails: number, annual: boolean) {
  if (billingPriceIsCustom(price)) return { to: "/contact", label: "Talk to us", intent: null };
  if (billingPriceIsFree(price)) return { to: "/register", label: "Start free", intent: null };
  const intent = { volume: includedEmails, annual };
  return { to: billingPathFromIntent(intent), label: "Get started", intent };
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

  function handleCurrency(next: PricingCurrency) {
    setCurrency(next);
    writePricingCurrency(next);
  }

  const cards = plans.length
    ? plans.map((p) => ({ slug: p.slug, name: p.name, description: p.description, includedEmails: p.included_emails, popular: p.popular, price: p.price }))
    : PRICING_TIERS.map((tier) => ({
        slug: tier.slug,
        name: tier.name,
        description: tier.blurb,
        includedEmails: tier.includedEmails,
        popular: Boolean(tier.popular),
        price: {
          currency,
          amount: tier.priceMonthly,
          amount_minor: null,
          formatted: tier.priceMonthly === null ? "Custom" : `$${tier.priceMonthly}`,
          usd_amount: tier.priceMonthly,
        } as BillingPlanPrice,
      }));

  return (
    <MarketingLayout immersive>
      {/* Hero + plans */}
      <section data-testid="pricing-hero" className="relative px-5 pb-24 pt-36 text-white md:px-10 md:pt-44">
        <div className="mx-auto max-w-[1400px]">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <SectionLabel>{PRICING_HERO.eyebrow}</SectionLabel>
              <h1 className="mt-6 font-sora text-[clamp(2.5rem,5.2vw,4.25rem)] font-medium leading-[1.04] tracking-[-0.045em]">
                <RevealText as="span" onMount delay={0.05} className="block" text={PRICING_HERO.title} />
                <RevealText as="span" onMount delay={0.2} className="block text-white/40" text={PRICING_HERO.titleMuted} />
              </h1>
            </div>
            <div>
              <p className="max-w-md text-[16px] leading-relaxed text-white/55">{PRICING_HERO.subtitle}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <MarketingButton to="/register">Start sending free</MarketingButton>
                <a href="#estimate" className={marketingButtonClass("secondary")}>
                  Estimate your bill
                </a>
              </div>
            </div>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 md:mt-20">
            <p className="text-[13.5px] text-white/45">
              Prices in {currency === "NGN" ? "Naira" : "US dollars"}, {annual ? "billed yearly" : "billed monthly"}.
            </p>
            <PricingToggles id="plans" currency={currency} onCurrency={handleCurrency} annual={annual} onAnnual={setAnnual} />
          </div>

          <div data-testid="pricing-plans" className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {cards.map((plan, i) => {
              const tier = TIER_BY_SLUG[plan.slug];
              const includedEmails = plan.includedEmails ?? tier?.includedEmails ?? 0;
              const isCustom = billingPriceIsCustom(plan.price);
              const isFree = billingPriceIsFree(plan.price);
              const displayPrice = isLoading && plans.length === 0 ? "…" : isCustom ? "Custom" : formatBillingPrice(plan.price, annual);
              const cta = planCta(plan.price, includedEmails, annual);

              return (
                <Reveal key={plan.slug} delay={0.05 * i} className="h-full">
                  <div
                    data-testid={`plan-${plan.slug}`}
                    className={cn(
                      CARD,
                      "relative flex h-full flex-col p-5 transition-colors duration-300 hover:border-white/20",
                      plan.popular && "border-primary/50 hover:border-primary/70",
                    )}
                  >
                    <div className="flex h-5 items-center justify-between gap-2">
                      <h2 className="text-[15px] font-medium">{plan.name}</h2>
                      {plan.popular ? (
                        <span className="rounded border border-primary/30 px-1.5 py-0.5 font-code text-[9.5px] uppercase leading-none tracking-wider text-primary">Popular</span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 min-h-[2.5rem] text-[12.5px] leading-snug text-white/45">{plan.description}</p>

                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="font-sora text-[34px] font-medium leading-none tracking-[-0.04em]">{displayPrice}</span>
                      {!isCustom && !isFree ? <span className="text-[13px] text-white/40">/{annual ? "yr" : "mo"}</span> : null}
                    </div>
                    <p className="mt-2 font-code text-[11.5px] text-white/50">
                      {formatVolumeLabel(includedEmails)} emails a month
                    </p>

                    <ul className="mt-6 flex-1 space-y-2 border-t border-[#262626] pt-5 text-[12.5px] text-white/60">
                      {(tier?.highlights ?? []).map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                          {line}
                        </li>
                      ))}
                    </ul>

                    <MarketingButton
                      to={cta.to}
                      size="sm"
                      variant={plan.popular ? "primary" : "secondary"}
                      data-testid={`plan-cta-${plan.slug}`}
                      onClick={() => {
                        if (cta.intent) writeBillingIntent(cta.intent);
                      }}
                      className="mt-6 w-full"
                    >
                      {cta.label}
                    </MarketingButton>
                  </div>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-5 text-[13px] text-white/40">
            Sandbox, virtual inboxes and domain verification are on every plan, Free included.{" "}
            <a href="#compare" className="text-white/70 underline-offset-4 hover:text-white hover:underline">
              Compare every feature
            </a>
          </p>
        </div>
      </section>

      {/* Estimate */}
      <section id="estimate" data-testid="pricing-estimate" className="relative scroll-mt-24 px-5 py-24 text-white md:px-10 md:py-32">
        <div className="mx-auto max-w-[1400px]">
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <SectionLabel>{PRICING_ESTIMATE.eyebrow}</SectionLabel>
              <RevealText as="h2" className={cn("mt-4 max-w-[16ch]", H2)} text={PRICING_ESTIMATE.title} />
            </div>
            <p className="max-w-md text-[15px] leading-relaxed text-white/50 lg:justify-self-end">{PRICING_ESTIMATE.body}</p>
          </div>

          <Reveal className="mt-12">
            <VolumeInstrument
              stepIndex={stepIndex}
              onStepChange={setStepIndex}
              currency={currency}
              onCurrency={handleCurrency}
              annual={annual}
              onAnnual={setAnnual}
              priceLabel={priceLabel}
              priceSuffix={priceSuffix}
              tierName={activeSlug ? TIER_BY_SLUG[activeSlug]?.name ?? null : null}
              quotePrice={isLoading ? null : quotePrice ?? null}
            />
          </Reveal>

          {/* Extra emails + enterprise */}
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <Reveal className="h-full">
              <div className={cn(CARD, "h-full p-6 md:p-8")}>
                <h3 className="text-[17px] font-medium">{PRICING_EXTRAS.topup.title}</h3>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="font-sora text-[34px] font-medium leading-none tracking-[-0.04em]">{PRICING_EXTRAS.topup.price}</span>
                  <span className="text-[13px] text-white/45">{PRICING_EXTRAS.topup.unit}</span>
                </p>
                <ul className="mt-6 divide-y divide-[#262626] border-t border-[#262626] text-[13.5px] text-white/55">
                  {PRICING_EXTRAS.topup.lines.map((line) => (
                    <li key={line} className="py-3">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.05} className="h-full">
              <div className={cn(CARD, "flex h-full flex-col p-6 md:p-8")}>
                <h3 className="text-[17px] font-medium">{PRICING_EXTRAS.enterprise.title}</h3>
                <p className="mt-3 text-[13.5px] text-white/50">{PRICING_EXTRAS.enterprise.body}</p>
                <ul className="mt-6 flex-1 divide-y divide-[#262626] border-t border-[#262626] text-[13.5px] text-white/55">
                  {PRICING_EXTRAS.enterprise.lines.map((line) => (
                    <li key={line} className="py-3">
                      {line}
                    </li>
                  ))}
                </ul>
                <MarketingButton to="/contact" variant="secondary" size="sm" className="mt-6 self-start">
                  Talk to us
                </MarketingButton>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <NairaCompare />

      {/* Compare */}
      <section id="compare" data-testid="pricing-compare" className="relative scroll-mt-24 px-5 py-24 text-white md:px-10 md:py-32">
        <div className="mx-auto max-w-[1400px]">
          <SectionLabel>Compare plans</SectionLabel>
          <RevealText as="h2" className={cn("mt-4", H2)} text="Every plan, line by line." />
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/50">What each plan includes, and its limits.</p>

          <p className="mt-10 font-code text-[11px] text-white/40 md:hidden">Swipe the table to see every plan →</p>
          <Reveal className={cn(CARD, "mt-3 overflow-x-auto md:mt-12")}>
            <table className="w-full min-w-[860px] text-[13.5px]">
              <thead>
                <tr className="border-b border-[#2b2b2b]">
                  <th className="sticky left-0 z-10 w-[28%] bg-[#161616] p-5 text-left font-code text-[10.5px] font-normal uppercase tracking-[0.14em] text-white/35">Feature</th>
                  {PRICING_TIERS.map((p) => (
                    <th
                      key={p.slug}
                      className={cn("p-5 text-left text-[14px] font-medium transition-colors duration-500", p.slug === activeSlug ? "text-primary" : "text-white")}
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
                      <td className="sticky left-0 z-10 bg-[#161616] px-5 pb-2 pt-7 text-[13px] font-medium text-white">{g.group}</td>
                      <td colSpan={PRICING_TIERS.length} />
                    </tr>
                    {g.rows.map((row) => (
                      <tr key={row[0]} className="border-b border-[#222] transition-colors last:border-0 hover:bg-white/[0.02]">
                        {row.map((cell, j) => {
                          const col = PRICING_TIERS[j - 1];
                          const isActiveCol = j > 0 && col?.slug === activeSlug;
                          return (
                            <td
                              key={`${row[0]}-${j}`}
                              className={cn(
                                "px-5 py-3 transition-colors duration-500",
                                j === 0
                                  ? "sticky left-0 z-10 w-[160px] min-w-[160px] bg-[#161616] text-white/55 md:w-auto"
                                  : "font-code text-[12.5px] text-white/85",
                                isActiveCol && "bg-primary/[0.04]",
                              )}
                            >
                              {cell === true ? (
                                <Check className="h-4 w-4 text-primary" aria-label="Included" />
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
          <p className="mt-4 text-[12.5px] text-white/35">The highlighted column follows the volume you picked above.</p>
        </div>
      </section>

      <BillingCheck />

      {/* FAQ */}
      <section data-testid="pricing-faq" className="relative px-5 py-24 text-white md:px-10 md:py-32">
        <div className="mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <div className="lg:sticky lg:top-32">
              <SectionLabel>FAQ</SectionLabel>
              <RevealText as="h2" className={cn("mt-4 max-w-[12ch]", H2)} text="Billing questions." />
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/50">
                Something else?{" "}
                <Link to="/contact" className="text-primary underline-offset-4 hover:underline">
                  Ask us
                </Link>
                .
              </p>
            </div>
          </div>
          <div className="border-t border-[#262626]">
            {PRICING_FAQ.map(([q, a], i) => (
              <FaqItem key={q} q={q} a={a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
            ))}
          </div>
        </div>
      </section>

      <SimpleCta testId="pricing-cta" title="Start free. Pay when you grow." note="3,000 emails free every month. No card required." />
    </MarketingLayout>
  );
}
