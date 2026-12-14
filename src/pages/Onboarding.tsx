import { type FormEvent, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Building, Code2, Loader2, Rocket, Users } from "lucide-react";
import { OnboardingShell } from "@/components/layouts/OnboardingShell";
import { authInputClass } from "@/components/auth/AuthField";
import { marketingButtonClass } from "@/components/marketing/MarketingButton";
import { REFERRAL_SOURCES } from "@/constants/onboarding";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useOnboardingMutations, useOnboardingStatus } from "@/hooks/useOnboarding";
import { toastError } from "@/lib/toast";
import { cn } from "@/lib/utils";

/**
 * Onboarding: three short questions, one per screen. No API key here; users make one
 * from the dashboard when they need it. Finishing goes to /onboarding/complete.
 */
const STEPS = ["Workspace", "How you found us", "About you"] as const;

const USE_CASES = [
  { id: "developer", icon: Code2, title: "Developer", desc: "Side projects and personal work." },
  { id: "startup", icon: Rocket, title: "Startup", desc: "1–50 people, shipping fast." },
  { id: "agency", icon: Users, title: "Agency", desc: "Multiple clients in one workspace." },
  { id: "enterprise", icon: Building, title: "Enterprise", desc: "50+ employees, compliance-heavy." },
];

export default function Onboarding() {
  const nav = useNavigate();
  const { user } = useAuth();
  const { data: status, isLoading } = useOnboardingStatus();
  const { createWorkspace, updateWorkspace, complete } = useOnboardingMutations();

  const [step, setStep] = useState(0);
  const [workspaceName, setWorkspaceName] = useState("");
  const [referralSource, setReferralSource] = useState("");
  const [referralOther, setReferralOther] = useState("");
  const [useCase, setUseCase] = useState("startup");
  const [submitting, setSubmitting] = useState(false);

  // Resume once on load: if the workspace exists, only the last question is left.
  const resumed = useRef(false);
  useEffect(() => {
    if (!status || resumed.current) return;
    resumed.current = true;
    if (status.workspace) {
      setWorkspaceName(status.workspace.name);
      if (status.workspace.use_case) setUseCase(status.workspace.use_case);
      setStep(2);
    }
    if (status.referral_source) setReferralSource(status.referral_source);
    if (status.referral_source_other) setReferralOther(status.referral_source_other);
  }, [status]);

  const canContinue =
    step === 0
      ? workspaceName.trim().length > 0
      : step === 1
        ? referralSource !== "" && (referralSource !== "other" || referralOther.trim().length > 0)
        : useCase !== "";

  async function next(e?: FormEvent) {
    e?.preventDefault();
    if (!canContinue || submitting) return;

    if (step === 0) {
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      if (step === 1) {
        await createWorkspace.mutateAsync({
          name: workspaceName.trim(),
          referral_source: referralSource,
          referral_source_other: referralSource === "other" ? referralOther.trim() : null,
        });
        setStep(2);
        return;
      }

      await updateWorkspace.mutateAsync({ use_case: useCase });
      await complete.mutateAsync();
      nav("/onboarding/complete", { replace: true });
    } catch (err) {
      toastError(err, step === 2 ? "Could not finish setup" : "Could not save progress");
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <OnboardingShell backdrop>
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-white/45">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
        </div>
      </OnboardingShell>
    );
  }

  const firstName = user?.name?.split(" ")[0];
  const isLast = step === STEPS.length - 1;

  return (
    <OnboardingShell
      backdrop
      right={user?.email ? <span className="hidden text-[13px] text-white/40 sm:inline">{user.email}</span> : null}
    >
      <div className="flex flex-col items-center px-4 pb-20 pt-6 sm:pt-12">
        <form onSubmit={next} className="mt-10 w-full max-w-[520px] sm:mt-16">
          <fieldset disabled={submitting} className="m-0 min-w-0 border-0 p-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {step === 0 && (
                  <div data-testid="onb-workspace">
                    <h1>{firstName ? `Welcome, ${firstName}.` : "Welcome."}</h1>
                    <p className="mt-2">What should we call your workspace? It holds your domains, keys and emails.</p>
                    <div className="mt-8">
                      <label htmlFor="onb-workspace-name" className="mb-2 block text-[13px] font-medium text-white/70">
                        Workspace name
                      </label>
                      <input
                        id="onb-workspace-name"
                        data-testid="onb-workspace-name"
                        autoFocus
                        value={workspaceName}
                        placeholder="Acme"
                        maxLength={255}
                        onChange={(e) => setWorkspaceName(e.target.value)}
                        className={authInputClass}
                      />
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div data-testid="onb-referral">
                    <h1>How did you hear about us?</h1>
                    <p className="mt-2">Helps us understand what&apos;s working.</p>
                    <div className="mt-8">
                      <label htmlFor="onb-referral-source" className="mb-2 block text-[13px] font-medium text-white/70">
                        Where did you find Mailvoidr?
                      </label>
                      <Select value={referralSource || undefined} onValueChange={setReferralSource}>
                        <SelectTrigger
                          id="onb-referral-source"
                          data-testid="onb-referral-source"
                          className="h-10 rounded-md border-[#2b2b2b] bg-[#161616] px-3 text-[14px] text-white shadow-none hover:border-[#3a3a3a] focus:border-primary/60 focus:ring-2 focus:ring-primary/15 data-[placeholder]:text-white/30"
                        >
                          <SelectValue placeholder="Select one…" />
                        </SelectTrigger>
                        <SelectContent className="dark border-[#2b2b2b] bg-[#161616] text-white">
                          {REFERRAL_SOURCES.map((r) => (
                            <SelectItem
                              key={r.value}
                              value={r.value}
                              data-testid={`onb-referral-${r.value}`}
                              className="text-[14px] text-white/80 focus:bg-[#222] focus:text-white"
                            >
                              {r.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <AnimatePresence initial={false}>
                      {referralSource === "other" && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <label htmlFor="onb-referral-other" className="mb-2 mt-5 block text-[13px] font-medium text-white/70">
                            Where did you hear about us?
                          </label>
                          <input
                            id="onb-referral-other"
                            data-testid="onb-referral-other"
                            autoFocus
                            value={referralOther}
                            maxLength={255}
                            placeholder="e.g. Hacker News, a Discord server…"
                            onChange={(e) => setReferralOther(e.target.value)}
                            className={authInputClass}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {step === 2 && (
                  <div data-testid="onb-usage">
                    <h1>What best describes you?</h1>
                    <p className="mt-2">Pick the closest one.</p>
                    <div role="radiogroup" aria-label="What best describes you?" className="mt-8 grid grid-cols-2 gap-2">
                      {USE_CASES.map((u) => {
                        const on = useCase === u.id;
                        return (
                          <button
                            key={u.id}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            onClick={() => setUseCase(u.id)}
                            data-testid={`onb-usecase-${u.id}`}
                            className={cn(
                              "rounded-lg border px-4 py-3.5 text-left transition-colors",
                              on
                                ? "border-primary/60 bg-primary/[0.07]"
                                : "border-[#2b2b2b] bg-[#161616] hover:border-[#3a3a3a] hover:bg-[#1a1a1a]",
                            )}
                          >
                            <span className="flex items-center gap-2 text-[14px] font-medium text-white">
                              <u.icon className={cn("h-3.5 w-3.5", on ? "text-primary" : "text-white/40")} />
                              {u.title}
                            </span>
                            <span className="mt-1 block text-[12.5px] leading-snug text-white/40">{u.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(s - 1, 0))}
                disabled={submitting}
                data-testid="onb-back"
                className={marketingButtonClass(
                  "secondary",
                  "md",
                  cn("border-[#2e2e2e] bg-[#1f1f1f] hover:border-[#3a3a3a] hover:bg-[#262626]", step === 0 && "invisible"),
                )}
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>

              <button
                type="submit"
                disabled={!canContinue || submitting}
                data-testid={isLast ? "onb-finish" : "onb-next"}
                className={marketingButtonClass("primary", "md", "px-5 disabled:cursor-not-allowed disabled:opacity-50")}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> {isLast ? "Finishing…" : "Saving…"}
                  </>
                ) : (
                  <>
                    {isLast ? "Finish" : "Continue"} <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    </OnboardingShell>
  );
}
