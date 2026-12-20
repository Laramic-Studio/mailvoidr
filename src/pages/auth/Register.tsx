import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { AuthField, authSecondaryButtonClass } from "@/components/auth/AuthField";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordStrengthMeter } from "@/components/auth/PasswordStrengthMeter";
import {
  isRecaptchaEnabled,
  RecaptchaField,
  type RecaptchaFieldHandle,
} from "@/components/auth/RecaptchaField";
import { FREE_SENDS_PER_MONTH } from "@/content/marketing/home";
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
        <h1>Create your account</h1>
        <p className="mt-2">
          {invitePreview.data?.workspace
            ? `Join ${invitePreview.data.workspace.name} on Mailvoidr.`
            : `${FREE_SENDS_PER_MONTH} emails free every month. No card required.`}
        </p>
      </div>
      <div className="mt-8 space-y-2.5">
        <button
          type="button"
          disabled={loading}
          onClick={() => startOAuth("github", inviteToken)}
          data-testid="social-github"
          className={authSecondaryButtonClass}
        >
          <GithubIcon className="h-4 w-4 invert dark:invert-0" /> Continue with GitHub
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => startOAuth("google", inviteToken)}
          data-testid="social-google"
          className={authSecondaryButtonClass}
        >
          <Google className="h-4 w-4" /> Continue with Google
        </button>
      </div>
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-[12.5px] text-muted-foreground">or use your email</span>
        <div className="h-px flex-1 bg-border" />
      </div>
      <form data-testid="register-form" onSubmit={handleSubmit} className="space-y-4">
        <fieldset disabled={loading} className="space-y-4 border-0 p-0 m-0 min-w-0">
          <AuthField
            label="Full name"
            name="name"
            type="text"
            required
            placeholder="Your name"
            data-testid="field-name"
            autoComplete="name"
          />
          <AuthField
            label="Email"
            name="email"
            type="email"
            required
            defaultValue={invitePreview.data?.email ?? ""}
            readOnly={Boolean(invitePreview.data?.email)}
            placeholder="you@example.com"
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
          <p className="px-2 text-center text-[12.5px] leading-relaxed text-muted-foreground">
            By creating an account you agree to our{" "}
            <Link to="/terms" target="_blank" rel="noopener noreferrer" className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" target="_blank" rel="noopener noreferrer" className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">
              Privacy Policy
            </Link>
            .
          </p>
        </fieldset>
      </form>
      <p className="mt-8 text-center text-[13.5px] text-muted-foreground">
        Already have an account? <Link to={loginHref} className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
