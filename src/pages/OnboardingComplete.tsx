import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { OnboardingShell } from "@/components/layouts/OnboardingShell";
import { marketingButtonClass } from "@/components/marketing/MarketingButton";
import { useAuth } from "@/hooks/useAuth";
import { billingPathFromIntent, readBillingIntent } from "@/lib/billing-intent";

/** Shown once, right after onboarding finishes. Not part of the step flow. */
export default function OnboardingComplete() {
  const nav = useNavigate();
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0];

  const goOn = () => {
    const intent = readBillingIntent();
    nav(intent ? billingPathFromIntent(intent) : "/dashboard", { replace: true });
  };

  return (
    <OnboardingShell backdrop>
      <div className="flex flex-col items-center px-4 pb-20 pt-16 text-center sm:pt-28">
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}
          className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-primary/10"
        >
          <Check className="h-6 w-6 text-primary" />
        </motion.span>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 max-w-[460px]"
          data-testid="onb-complete"
        >
          <h1>You&apos;re all set{firstName ? `, ${firstName}` : ""}.</h1>
          <p className="mt-3">
            Your workspace is ready. Head to your dashboard to send your first test email or create an API key.
          </p>
          <button
            type="button"
            onClick={goOn}
            autoFocus
            data-testid="onb-complete-continue"
            className={marketingButtonClass("primary", "md", "mt-8 px-5")}
          >
            Go to dashboard <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      </div>
    </OnboardingShell>
  );
}
