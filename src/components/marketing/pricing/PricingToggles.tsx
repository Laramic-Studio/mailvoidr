import { PillTabs } from "@/components/avara/PillTabs";
import type { PricingCurrency } from "@/types";

const CURRENCIES = [
  { value: "USD", label: "Dollars" },
  { value: "NGN", label: "Naira" },
] as const;

const PERIODS = [
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Yearly, 2 months free" },
] as const;

/** Currency and billing period. The plans and the estimate both use it, bound to the same state. */
export function PricingToggles({
  id,
  currency,
  onCurrency,
  annual,
  onAnnual,
}: {
  id: string;
  currency: PricingCurrency;
  onCurrency: (c: PricingCurrency) => void;
  annual: boolean;
  onAnnual: (a: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <PillTabs label="Currency" items={CURRENCIES} value={currency} onChange={(v) => onCurrency(v as PricingCurrency)} testId={`${id}-currency`} />
      <PillTabs label="Billing period" items={PERIODS} value={annual ? "annual" : "monthly"} onChange={(v) => onAnnual(v === "annual")} testId={`${id}-billing`} />
    </div>
  );
}
