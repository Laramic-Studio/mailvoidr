import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { PricingCurrency } from "@/types";

function Segmented<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: T;
  options: { value: T; label: ReactNode; testId: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="relative inline-flex rounded-md border border-[#2b2b2b] bg-[#161616] p-0.5">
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
              "relative z-0 rounded-[5px] px-3 py-1.5 text-[13px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50",
              on ? "text-white" : "text-white/50 hover:text-white",
            )}
          >
            {on ? (
              <motion.span
                layoutId={`seg-${id}`}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-[5px] border border-white/10 bg-[#262626]"
              />
            ) : null}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Currency and billing period. The hero and the estimator both use it, bound to the same state. */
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
    <div className="flex flex-wrap items-center gap-2">
      <Segmented
        id={`${id}-currency`}
        label="Currency"
        value={currency}
        onChange={onCurrency}
        options={[
          { value: "USD", label: "USD", testId: `${id}-currency-usd` },
          { value: "NGN", label: "NGN", testId: `${id}-currency-ngn` },
        ]}
      />
      <Segmented
        id={`${id}-billing`}
        label="Billing period"
        value={annual ? "annual" : "monthly"}
        onChange={(v) => onAnnual(v === "annual")}
        options={[
          { value: "monthly", label: "Monthly", testId: `${id}-billing-monthly` },
          {
            value: "annual",
            label: (
              <>
                Annual <span className="ml-1 font-code text-[10.5px] text-primary">2 months free</span>
              </>
            ),
            testId: `${id}-billing-annual`,
          },
        ]}
      />
    </div>
  );
}
