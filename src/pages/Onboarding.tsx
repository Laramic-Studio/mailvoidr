import { type FormEvent, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Briefcase, Building, Loader2, User, Users } from "lucide-react";
import { OnboardingShell } from "@/components/layouts/OnboardingShell";
import { authInputClass } from "@/components/auth/AuthField";
import { marketingButtonClass } from "@/components/marketing/MarketingButton";
import { REFERRAL_SOURCES } from "@/constants/onboarding";
import { FormSelect } from "@/components/form/FormSelect";
import { WELL, WELL_HOVER } from "@/components/avara/styles";
import { useAuth } from "@/hooks/useAuth";
import { useOnboardingMutations, useOnboardingStatus } from "@/hooks/useOnboarding";
import { toastError } from "@/lib/toast";
import { cn } from "@/lib/utils";

/**
 * Onboarding: three short questions, one per screen. No API key here; users make one
 * from the dashboard when they need it. Finishing goes to /onboarding/complete.
 */
const STEPS = ["Your workspace", "How you found us", "Who you send for"] as const;

/** The ids are fixed by the API (developer, startup, agency, enterprise); only the words are ours. */
const USE_CASES = [
  { id: "developer", icon: User, title: "Just me", desc: "A newsletter, side project or my own business." },
  { id: "startup", icon: Users, title: "A small team", desc: "A startup or business of up to 50 people." },
  { id: "agency", icon: Briefcase, title: "An agency", desc: "I send emails for several clients." },
  { id: "enterprise", icon: Building, title: "A large company", desc: "More than 50 people." },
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
      <OnboardingShell>
        <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading…
        </div>
      </OnboardingShell>
    );
  }

  const firstName = user?.name?.split(" ")[0];
  const isLast = step === STEPS.length - 1;

  return (
    <OnboardingShell right={user?.email ? <span className="hidden text-[13px] text-muted-foreground sm:inline">{user.email}</span> : null}>
      <div className="flex flex-col items-center px-4 pb-20 pt-6 sm:pt-12">
        <form onSubmit={next} className="mt-6 w-full max-w-[520px] sm:mt-14">
          <fieldset disabled={submitting} className="m-0 min-w-0 border-0 p-0">
            <div className="mb-10" data-testid="onb-progress">
              <div className="flex gap-1.5" aria-hidden>
                {STEPS.map((label, i) => (
                  <span key={label} className="relative h-1 flex-1 overflow-hidden rounded-full bg-foreground/10">
                    <span
                      className="absolute inset-0 origin-left rounded-full bg-primary transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ transform: `scaleX(${i <= step ? 1 : 0})` }}
                    />
                  </span>
                ))}
              </div>
              <p className="mt-3 text-[12.5px] text-muted-foreground">
                Step {step + 1} of {STEPS.length} · {STEPS[step]}
              </p>
            </div>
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
                    <p className="mt-2">Name your workspace. Your emails, newsletters and subscribers live here. You can rename it later.</p>
                    <div className="mt-8">
                      <label htmlFor="onb-workspace-name" className="mb-1.5 block px-1 text-[13px]">
                        Workspace name
                      </label>
                      <input
                        id="onb-workspace-name"
                        data-testid="onb-workspace-name"
                        autoFocus
                        value={workspaceName}
                        placeholder="e.g. Acme or The Weekly Letter"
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
                    <p className="mt-2">It helps us know where people find us.</p>
                    <div className="mt-8">
                      <p className="mb-1.5 px-1 text-[13px]">
                        Where did you find Mailvoidr?
                      </p>
                      <FormSelect
                        value={referralSource}
                        onValueChange={setReferralSource}
                        options={REFERRAL_SOURCES}
                        placeholder="Pick one"
                        ariaLabel="Where did you find Mailvoidr?"
                        data-testid="onb-referral-source"
                      />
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
                          <label htmlFor="onb-referral-other" className="mb-1.5 mt-5 block px-1 text-[13px]">
                            Tell us where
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
                    <h1>Who are you sending for?</h1>
                    <p className="mt-2">Pick the closest one. It won&apos;t limit what you can do.</p>
                    <div role="radiogroup" aria-label="Who are you sending for?" className="mt-8 grid grid-cols-2 gap-2">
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
                              "rounded-[1.25rem] px-4 py-4 text-left outline-none ring-2 transition-[background-color,box-shadow] duration-300 focus-visible:ring-ring/50",
                              WELL,
                              on ? "ring-primary/70" : cn("ring-transparent", WELL_HOVER),
                            )}
                          >
                            <span className="flex items-center gap-2 text-[14px] font-medium">
                              <u.icon className={cn("h-3.5 w-3.5 transition-colors", on ? "text-primary" : "text-muted-foreground")} />
                              {u.title}
                            </span>
                            <span className="mt-1 block text-[12.5px] leading-snug text-muted-foreground">{u.desc}</span>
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
                className={marketingButtonClass("secondary", "md", cn(step === 0 && "invisible"))}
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
