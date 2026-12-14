import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { OtpInput } from "@/components/auth/OtpInput";
import { SubmitButton } from "@/components/SubmitButton";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { forgotPassword, verifyPasswordResetCode } from "@/lib/api/auth";
import axios from "axios";
import { toastError, toastSuccess } from "@/lib/toast";
import { ArrowLeft } from "lucide-react";

const OTP_LENGTH = 6;
// Matches the server-side cooldown between reset codes for one address.
const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyResetCode() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { loading, run } = useAsyncAction();
  const [resending, setResending] = useState(false);
  const [code, setCode] = useState("");
  // A code was just sent by the previous step, so the cooldown is already running.
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  const email = params.get("email") ?? "";

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!email) {
    return <Navigate to="/forgot-password" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    await run(async () => {
      const token = await verifyPasswordResetCode(email, code);
      nav(`/reset-password?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`, { replace: true });
    }, { fallbackMessage: "Invalid or expired code" });
  }

  async function handleResend() {
    setResending(true);
    setCode("");
    try {
      await forgotPassword(email);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      toastSuccess("If this email exist you should receieve a reset password code.");
    } catch (err) {
      const retryAfter = axios.isAxiosError(err) ? Number(err.response?.data?.retry_after) : NaN;
      if (Number.isFinite(retryAfter) && retryAfter > 0) setCooldown(retryAfter);
      toastError(err, "Could not resend code");
    } finally {
      setResending(false);
    }
  }

  const disabled = loading || resending;

  return (
    <AuthLayout>
      <Link to="/forgot-password" className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground hover:text-foreground mb-8">
        <ArrowLeft className="w-3 h-3" /> Use a different email
      </Link>
      {/* <div className="inline-flex items-center justify-center w-10 h-10 mb-5 border rounded-md bg-primary/15 border-primary/30 text-primary">
        <Mail className="w-4 h-4" />
      </div> */}
      <h1 className="text-2xl font-medium tracking-tight">Enter reset code</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        If an account exists for <span className="font-mono text-foreground">{email}</span>, we sent a 6-digit code.
      </p>
      <form data-testid="verify-reset-form" onSubmit={handleSubmit} className="mt-8 space-y-6">
        <fieldset disabled={disabled} className="min-w-0 p-0 m-0 space-y-6 border-0">
          <OtpInput
            data-testid="verify-reset-otp"
            value={code}
            onChange={setCode}
            disabled={disabled}
            length={OTP_LENGTH}
          />
          <SubmitButton
            data-testid="verify-reset-continue"
            loading={loading}
            loadingText="Verifying…"
            disabled={code.length !== OTP_LENGTH}
          >
            Continue
          </SubmitButton>
        </fieldset>
      </form>
      <button
        type="button"
        onClick={handleResend}
        disabled={disabled || cooldown > 0}
        data-testid="verify-reset-resend"
        className="mt-4 h-11 w-full rounded-full bg-white/[0.04] px-4 text-[14px] text-white/80 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] transition-colors hover:bg-white/[0.08] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {resending ? "Sending…" : cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
      </button>
    </AuthLayout>
  );
}
