import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Minus, Plus } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { TRAY, WELL } from "@/components/avara/styles";
import { ComparePlans } from "@/components/billing/ComparePlans";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { MarketingButton, marketingButtonClass } from "@/components/marketing/MarketingButton";
import { Reveal, RevealText } from "@/components/marketing/landing/RevealText";
import { SectionHeading } from "@/components/marketing/landing/SectionHeading";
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
  PRICING_ESTIMATE,
  PRICING_EXTRAS,
  PRICING_FAQ,
  PRICING_HERO,
  PRICING_NEWSLETTERS,
  PRICING_TIERS,
  VOLUME_STEPS,
} from "@/content/marketing/pricing";

const TIER_BY_SLUG = Object.fromEntries(PRICING_TIERS.map((tier) => [tier.slug, tier]));

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <div className="px-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="group flex w-full items-center justify-between gap-6 rounded-[1.25rem] px-4 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <span className={cn("text-[15.5px] font-medium tracking-[-0.01em] transition-colors", !open && "text-foreground/80 group-hover:text-foreground")}>{q}</span>
        <span className={cn(WELL, "grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors group-hover:text-foreground")}>
          {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
        </span>
      </button>
      <div className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="min-h-0 overflow-hidden">
          <p className="px-4 pb-5 pr-14 text-[14.5px] leading-relaxed text-muted-foreground">{a}</p>
        </div>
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
      <section data-testid="pricing-hero" className="px-5 pb-16 pt-[138px] md:px-10 md:pb-24 md:pt-[154px]">
        <div className="mx-auto max-w-[900px] text-center">
          <RevealText as="h1" onMount className="text-balance text-[clamp(2.6rem,5.4vw,4.6rem)] font-normal leading-[1.04] tracking-[-0.04em]" text={PRICING_HERO.title} />
          <p className="mx-auto mt-6 max-w-[38rem] text-pretty text-[16px] leading-relaxed text-muted-foreground md:text-[18px]">{PRICING_HERO.subtitle}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            <MarketingButton to="/register" size="lg">Start sending free</MarketingButton>
            <a href="#estimate" className={marketingButtonClass("secondary", "lg")}>Work out your price</a>
          </div>
          <p className="mt-4 text-[13px] text-muted-foreground">{PRICING_HERO.note}</p>
        </div>

        <div className="mx-auto mt-16 max-w-[1180px] md:mt-20">
          <PricingToggles id="plans" currency={currency} onCurrency={handleCurrency} annual={annual} onAnnual={setAnnual} />

          <div data-testid="pricing-plans" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((plan, i) => {
              const tier = TIER_BY_SLUG[plan.slug];
              const includedEmails = plan.includedEmails ?? tier?.includedEmails ?? 0;
              const isCustom = billingPriceIsCustom(plan.price);
              const isFree = billingPriceIsFree(plan.price);
              const displayPrice = isLoading && plans.length === 0 ? "…" : isCustom ? "Custom" : formatBillingPrice(plan.price, annual);
              const cta = planCta(plan.price, includedEmails, annual);
              const picked = plan.slug === activeSlug;

              return (
                <Reveal key={plan.slug} delay={0.04 * (i % 4)} y={16} className="h-full">
                  <article
                    data-testid={`plan-${plan.slug}`}
                    className={cn(TRAY, "relative flex h-full flex-col p-6 transition-shadow duration-500", plan.popular && "ring-2 ring-primary/70 dark:ring-primary/70")}
                  >
                    <div className="flex h-5 items-center justify-between gap-2">
                      <h2 className="text-[15px] font-medium tracking-tight">{plan.name}</h2>
                      {plan.popular ? <span className="text-[12.5px] text-primary">Most picked</span> : picked ? <span className="text-[12.5px] text-muted-foreground">Fits your number</span> : null}
                    </div>
                    <p className="mt-1.5 min-h-[2.5rem] text-[13px] leading-snug text-muted-foreground">{tier?.blurb ?? plan.description}</p>

                    <p className="mt-5 flex items-baseline gap-1">
                      <span className="text-[34px] font-normal leading-none tabular-nums tracking-[-0.035em]">{displayPrice}</span>
                      {!isCustom && !isFree ? <span className="text-[13px] text-muted-foreground">a {annual ? "year" : "month"}</span> : null}
                    </p>
                    <p className="mt-2.5 text-[13.5px]">{formatVolumeLabel(includedEmails)} app emails a month</p>

                    <ul className="mt-5 flex-1 space-y-2.5 border-t border-foreground/[0.06] pt-5 text-[13px] text-muted-foreground">
                      {(tier?.highlights ?? []).map((line) => (
                        <li key={line} className="flex items-start gap-2.5">
                          <Check aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                          {line}
                        </li>
                      ))}
                    </ul>

                    <MarketingButton
                      to={cta.to}
                      variant={plan.popular ? "primary" : "secondary"}
                      data-testid={`plan-cta-${plan.slug}`}
                      onClick={() => {
                        if (cta.intent) writeBillingIntent(cta.intent);
                      }}
                      className="mt-6 w-full"
                    >
                      {cta.label}
                    </MarketingButton>
                  </article>
                </Reveal>
              );
            })}

            {/* Newsletters, in the grid's last slot: true on every plan above. */}
            <Reveal delay={0.12} y={16} className="h-full">
              <article data-testid="pricing-newsletters" className={cn(WELL, "flex h-full flex-col rounded-[1.75rem] p-6")}>
                <h2 className="text-[15px] font-medium tracking-tight">{PRICING_NEWSLETTERS.title}</h2>
                <ul className="mt-5 flex-1 space-y-4">
                  {PRICING_NEWSLETTERS.points.map(([title, body]) => (
                    <li key={title}>
                      <p className="text-[14px] font-medium">{title}</p>
                      <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{body}</p>
                    </li>
                  ))}
                </ul>
                <Link to="/features#newsletters" className="mt-6 text-[13.5px] underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">
                  What newsletters can do
                </Link>
              </article>
            </Reveal>
          </div>
          <p className="mt-6 text-center text-[13px] text-muted-foreground">
            The test inbox, throwaway inboxes and your own domain are on every plan, Free included.{" "}
            <a href="#compare" className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">
              Compare every plan
            </a>
          </p>
        </div>
      </section>

      {/* Estimate */}
      <section id="estimate" data-testid="pricing-estimate" className="scroll-mt-20 px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1180px]">
          <SectionHeading title={PRICING_ESTIMATE.title}>{PRICING_ESTIMATE.body}</SectionHeading>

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

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Reveal className="h-full">
              <div className={cn(TRAY, "h-full p-6 md:p-8")}>
                <h3 className="text-[17px] font-medium tracking-tight">{PRICING_EXTRAS.topup.title}</h3>
                <p className="mt-4 flex items-baseline gap-2">
                  <span className="text-[34px] font-normal leading-none tracking-[-0.035em]">{PRICING_EXTRAS.topup.price}</span>
                  <span className="text-[13px] text-muted-foreground">{PRICING_EXTRAS.topup.unit}</span>
                </p>
                <ul className="mt-6 divide-y divide-foreground/[0.06] border-t border-foreground/[0.06] text-[13.5px] text-muted-foreground">
                  {PRICING_EXTRAS.topup.lines.map((line) => (
                    <li key={line} className="py-3">{line}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={0.05} className="h-full">
              <div className={cn(TRAY, "flex h-full flex-col p-6 md:p-8")}>
                <h3 className="text-[17px] font-medium tracking-tight">{PRICING_EXTRAS.enterprise.title}</h3>
                <p className="mt-3 text-[13.5px] text-muted-foreground">{PRICING_EXTRAS.enterprise.body}</p>
                <ul className="mt-6 flex-1 divide-y divide-foreground/[0.06] border-t border-foreground/[0.06] text-[13.5px] text-muted-foreground">
                  {PRICING_EXTRAS.enterprise.lines.map((line) => (
                    <li key={line} className="py-3">{line}</li>
                  ))}
                </ul>
                <MarketingButton to="/contact" variant="secondary" className="mt-6 self-start">
                  Talk to us
                </MarketingButton>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <NairaCompare />

      {/* Compare: the dashboard's table, tinted on the plan that fits the slider. */}
      <section id="compare" data-testid="pricing-compare" className="scroll-mt-20 px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto max-w-[1180px]">
          <SectionHeading title="Every plan, side by side.">The tinted column is the plan that fits the number you picked above.</SectionHeading>
          <p className="mt-8 text-[13px] text-muted-foreground md:hidden">Swipe the table to see every plan.</p>
          <Reveal className="mt-3 md:mt-12">
            <ComparePlans currentSlug={activeSlug ?? ""} />
          </Reveal>
        </div>
      </section>

      <BillingCheck />

      {/* FAQ */}
      <section data-testid="pricing-faq" className="px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading title="Questions about paying">
              Something else?{" "}
              <Link to="/contact" className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">
                Ask us
              </Link>
              .
            </SectionHeading>
          </div>
          <div className={cn(TRAY, "divide-y divide-foreground/[0.06] py-2")}>
            {PRICING_FAQ.map(([q, a], i) => (
              <FaqItem key={q} q={q} a={a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? null : i)} />
            ))}
          </div>
        </div>
      </section>

      <ClosingCta testId="pricing-cta" title="Start free. Pay when you grow." secondary={{ to: "/contact", label: "Talk to us" }} note={PRICING_HERO.note} />
    </MarketingLayout>
  );
}
