import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { AuthField } from "@/components/auth/AuthField";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import {
  isRecaptchaEnabled,
  RecaptchaField,
  type RecaptchaFieldHandle,
} from "@/components/auth/RecaptchaField";
import { SubmitButton } from "@/components/SubmitButton";
import { useAuth } from "@/hooks/useAuth";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { useInvitationByToken } from "@/hooks/useWorkspaces";
import { writeBillingIntent } from "@/lib/billing-intent";
import { storePendingInviteToken, verifyEmailPath } from "@/lib/invite-flow";
import { startOAuth } from "@/lib/oauth";
import { toastFailure } from "@/lib/toast";
import { GitHubLight, Google } from "developer-icons";


export default function Register() {
  const nav = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteToken = searchParams.get("invite_token");
  const volumeParam = Number(searchParams.get("volume"));
  const annualParam = searchParams.get("annual") === "1";
  const invitePreview = useInvitationByToken(inviteToken);
  const { register } = useAuth();
  const { loading, run } = useAsyncAction();
  const [password, setPassword] = useState("");
  const GithubIcon = GitHubLight;
  const recaptchaRef = useRef<RecaptchaFieldHandle>(null);
  useEffect(() => {
    if (inviteToken) {
      storePendingInviteToken(inviteToken);
    }
  }, [inviteToken]);

  useEffect(() => {
    if (Number.isFinite(volumeParam) && volumeParam > 0) {
      writeBillingIntent({ volume: volumeParam, annual: annualParam });
    }
  }, [volumeParam, annualParam]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password"));
    const recaptchaToken = recaptchaRef.current?.getValue() ?? null;

    if (isRecaptchaEnabled() && !recaptchaToken) {
      toastFailure("Please complete the captcha");
      return;
    }

    await run(async () => {
      if (inviteToken) {
        storePendingInviteToken(inviteToken);
      }

      try {
        await register({
          name: String(form.get("name")),
          email: String(form.get("email")),
          password,
          password_confirmation: password,
          invite_token: inviteToken ?? undefined,
          recaptcha_token: recaptchaToken ?? undefined,
        });

        nav(verifyEmailPath(inviteToken));
      } catch (error) {
        recaptchaRef.current?.reset();
        throw error;
      }
    }, { fallbackMessage: "Registration failed" });
  }

  const loginHref = inviteToken
    ? `/login?invite_token=${encodeURIComponent(inviteToken)}`
    : "/login";

  return (
    <AuthLayout>
      <div>
        <h1 className="text-2xl tracking-tight font-medium">Create your account</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {invitePreview.data?.workspace
            ? `Join ${invitePreview.data.workspace.name} on Mailvoidr.`
            : "Start sending in under 5 minutes. No credit card required."}
        </p>
      </div>
      <div className="mt-8 space-y-2.5">
        <button
          type="button"
          disabled={loading}
          onClick={() => startOAuth("github", inviteToken)}
          data-testid="social-github"
          className="group flex h-11 w-full items-center justify-center gap-2.5 rounded-full bg-white/[0.04] px-4 text-[14px] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] outline-none transition-[background-color,box-shadow,transform] duration-300 hover:bg-white/[0.08] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)] focus-visible:shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.7),0_0_0_4px_hsl(var(--primary)/0.12)] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <GithubIcon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" /> Continue with GitHub
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => startOAuth("google", inviteToken)}
          data-testid="social-google"
          className="group flex h-11 w-full items-center justify-center gap-2.5 rounded-full bg-white/[0.04] px-4 text-[14px] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] outline-none transition-[background-color,box-shadow,transform] duration-300 hover:bg-white/[0.08] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)] focus-visible:shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.7),0_0_0_4px_hsl(var(--primary)/0.12)] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Google className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" /> Continue with Google
        </button>
      </div>
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/[0.08]" />
        <span className="text-[11px] text-muted-foreground font-mono uppercase tracking-wider">or</span>
        <div className="h-px flex-1 bg-white/[0.08]" />
      </div>
      <form data-testid="register-form" onSubmit={handleSubmit} className="space-y-4">
        <fieldset disabled={loading} className="space-y-4 border-0 p-0 m-0 min-w-0">
          <AuthField
            label="Full name"
            name="name"
            type="text"
            required
            placeholder="John Doe"
            data-testid="field-name"
            autoComplete="name"
          />
          <AuthField
            label="email"
            name="email"
            type="email"
            required
            defaultValue={invitePreview.data?.email ?? ""}
            readOnly={Boolean(invitePreview.data?.email)}
            placeholder="you@gmail.com"
            data-testid="field-email"
            autoComplete="email"
          />
          <div>
            <PasswordField
              label="Password"
              name="password"
              required
              minLength={8}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              data-testid="field-password"
              autoComplete="new-password"
            />
            <PasswordStrengthMeter password={password} />
          </div>
          <RecaptchaField ref={recaptchaRef} />
          <SubmitButton data-testid="register-submit" loading={loading} loadingText="Creating account…">
            Create account
          </SubmitButton>
          <p className="text-[11.5px] text-muted-foreground text-center">
            By signing up, you agree to our{" "}
            <Link to="/terms" target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </fieldset>
      </form>
      <p className="mt-6 text-center text-[13px] text-muted-foreground">
        Already have an account? <Link to={loginHref} className="text-primary underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
