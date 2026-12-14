import { type FormEvent, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { AuthField } from "@/components/auth/AuthField";
import { PasswordField } from "@/components/auth/PasswordField";
import {
  isRecaptchaEnabled,
  RecaptchaField,
  type RecaptchaFieldHandle,
} from "@/components/auth/RecaptchaField";
import { SubmitButton } from "@/components/SubmitButton";
import { useAuth } from "@/hooks/useAuth";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { inviteAcceptPath, postAuthDestination, storePendingInviteToken } from "@/lib/invite-flow";
import { startOAuth, type OAuthProvider } from "@/lib/oauth";
import { toastFailure } from "@/lib/toast";
import { GitHubLight, Google } from "developer-icons";

export default function Login() {
  const nav = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const inviteToken = searchParams.get("invite_token");
  const redirectTo =
    inviteAcceptPath(inviteToken) ??
    (location.state as { from?: string } | null)?.from ??
    null;
  const registerHref = (() => {
    const params = new URLSearchParams();
    if (inviteToken) params.set("invite_token", inviteToken);
    if (redirectTo?.startsWith("/dashboard/billing")) {
      try {
        const billingUrl = new URL(redirectTo, "http://localhost");
        const volume = billingUrl.searchParams.get("volume");
        const annual = billingUrl.searchParams.get("annual");
        if (volume) params.set("volume", volume);
        if (annual) params.set("annual", annual);
      } catch {
        // ignore malformed redirect
      }
    }
    const query = params.toString();
    return query ? `/register?${query}` : "/register";
  })();
  const { login } = useAuth();
  const { loading, run } = useAsyncAction();
  const recaptchaRef = useRef<RecaptchaFieldHandle>(null);
  useEffect(() => {
    if (inviteToken) {
      storePendingInviteToken(inviteToken);
    }
  }, [inviteToken]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const recaptchaToken = recaptchaRef.current?.getValue() ?? null;
    if (isRecaptchaEnabled() && !recaptchaToken) {
      toastFailure("Please complete the captcha");
      return;
    }

    await run(async () => {
      try {
        const response = await login({
          email: String(form.get("email")),
          password: String(form.get("password")),
          recaptcha_token: recaptchaToken ?? undefined,
        });

        if (response.two_factor_required && response.login_token) {
          nav("/2fa", {
            state: {
              login_token: response.login_token,
              redirectTo: redirectTo ?? postAuthDestination({ email_verified: true, onboarding_completed: false }, { inviteToken }),
            },
          });
          return;
        }

        nav(
          redirectTo ??
            postAuthDestination(response.user, { inviteToken }),
        );
      } catch (error) {
        recaptchaRef.current?.reset();
        throw error;
      }
    }, { fallbackMessage: "Sign in failed" });
  }

  return (
    <AuthLayout>
      <div>
        <h1 className="text-2xl tracking-tight font-medium">Welcome back</h1>
        <p className="mt-1.5 text-sm text-muted-foreground">Sign in to your Mailvoidr workspace</p>
      </div>
      <div className="mt-8 space-y-2.5">
        <SocialBtn
          icon={GitHubLight}
          label="Continue with GitHub"
          provider="github"
          inviteToken={inviteToken}
          disabled={loading}
        />
        <SocialBtn
          icon={Google}
          label="Continue with Google"
          provider="google"
          inviteToken={inviteToken}
          disabled={loading}
        />
      </div>
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-white/[0.08]" />
        <span className="text-[11px] text-muted-foreground font-mono uppercase tracking-wider">or</span>
        <div className="h-px flex-1 bg-white/[0.08]" />
      </div>
      <form data-testid="login-form" onSubmit={handleSubmit} className="space-y-4">
        <fieldset disabled={loading} className="space-y-4 border-0 p-0 m-0 min-w-0">
          <AuthField
            label="Email"
            type="email"
            name="email"
            placeholder="you@company.com"
            data-testid="field-email"
            required
            autoComplete="email"
          />
          <PasswordField
            label="Password"
            name="password"
            placeholder="••••••••"
            data-testid="field-password"
            required
            autoComplete="current-password"
            rightLabel={<Link to="/forgot-password" className="text-[11.5px] text-muted-foreground hover:text-foreground">Forgot?</Link>}
          />
          <RecaptchaField ref={recaptchaRef} />
          <SubmitButton data-testid="login-submit" loading={loading} loadingText="Signing in…">
            Sign in
          </SubmitButton>
        </fieldset>
      </form>
      <p className="mt-6 text-center text-[13px] text-muted-foreground">
        Don&apos;t have an account? <Link to={registerHref} className="text-primary underline-offset-4 hover:underline">Create one</Link>
      </p>
    </AuthLayout>
  );
}

function SocialBtn({
  icon: Icon,
  label,
  provider,
  inviteToken,
  disabled,
}: {
  icon: typeof GitHubLight | typeof Google;
  label: string;
  provider: OAuthProvider;
  inviteToken?: string | null;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => startOAuth(provider, inviteToken)}
      data-testid={`social-${provider}`}
      className="group flex h-11 w-full items-center justify-center gap-2.5 rounded-full bg-white/[0.04] px-4 text-[14px] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] outline-none transition-[background-color,box-shadow,transform] duration-300 hover:bg-white/[0.08] hover:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)] focus-visible:shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.7),0_0_0_4px_hsl(var(--primary)/0.12)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
    >
      <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" /> {label}
    </button>
  );
}
