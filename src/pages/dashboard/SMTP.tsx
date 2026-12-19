import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { PageHeader } from "@/components/PageHeader";
import { cn } from "@/lib/utils";
import { QueryErrorState } from "@/components/QueryErrorState";
import { EmptyState, EmptyStateButton } from "@/components/EmptyState";
import { StatusBadge } from "@/components/StatusBadge";
import { CodeBlock } from "@/components/CodeBlock";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { useSandbox, useSandboxMutations } from "@/hooks/useSandbox";
import {
  useSmtpCredentialMutations,
  useSmtpCredentials,
} from "@/hooks/useSmtpCredentials";
import { toastError, toastSuccess } from "@/lib/toast";
import type { SandboxInbox, SmtpCredential } from "@/types";
import {
  Copy,
  Eye,
  EyeOff,
  Loader2,
  RefreshCw,
  FlaskConical,
  Zap,
  Inbox,
} from "lucide-react";

type SmtpMode = "test" | "live";

export default function SMTP() {
  const [mode, setMode] = useState<SmtpMode>("test");

  return (
    <DashboardLayout>
      <PageHeader
        eyebrow="Developer"
        title="SMTP"
        description="Put these settings in your app's mail config to send through MailVoidr."
      />
      <div className="space-y-6">
        <ModeSwitch mode={mode} onModeChange={setMode} />
        {mode === "test" ? <TestSmtpPanel /> : <LiveSmtpPanel />}
      </div>
    </DashboardLayout>
  );
}

const MODES: {
  id: SmtpMode;
  title: string;
  desc: string;
  icon: typeof FlaskConical;
}[] = [
  {
    id: "test",
    title: "For testing",
    desc: "Mail is caught in your sandbox inbox. Nobody receives it.",
    icon: FlaskConical,
  },
  {
    id: "live",
    title: "For real sending",
    desc: "Mail is delivered to the people you send it to.",
    icon: Zap,
  },
];

/** Two plain choices: where should mail sent with these settings go? */
function ModeSwitch({
  mode,
  onModeChange,
}: {
  mode: SmtpMode;
  onModeChange: (mode: SmtpMode) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Which SMTP settings"
      className="grid gap-3 sm:grid-cols-2"
    >
      {MODES.map((m) => {
        const on = m.id === mode;
        const Icon = m.icon;
        return (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={on}
            data-testid={`smtp-tab-${m.id}`}
            onClick={() => onModeChange(m.id)}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-4 text-left transition-colors",
              on
                ? "border-primary/60 bg-primary/[0.05]"
                : "border-border bg-card hover:border-foreground/20",
            )}
          >
            <span
              className={cn(
                "mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                on ? "border-primary" : "border-muted-foreground/50",
              )}
            >
              {on ? <span className="h-2 w-2 rounded-full bg-primary" /> : null}
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2 text-[14px] font-medium">
                <Icon
                  className={cn(
                    "h-3.5 w-3.5",
                    on ? "text-primary" : "text-muted-foreground",
                  )}
                />
                {m.title}
              </span>
              <span className="mt-1 block text-[12.5px] leading-snug text-muted-foreground">
                {m.desc}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function TestSmtpToolbar() {
  const [showRegenerateConfirm, setShowRegenerateConfirm] = useState(false);
  const { data } = useSandbox();
  const { regenerateCredentials } = useSandboxMutations();
  const inbox = data?.inbox ?? null;

  async function handleRegenerateConfirm() {
    if (!inbox) return;

    try {
      const result = await regenerateCredentials.mutateAsync();
      setShowRegenerateConfirm(false);
      toastSuccess(result.message ?? "Sandbox SMTP credentials regenerated.");
    } catch (error) {
      toastError(error, "Could not regenerate sandbox credentials.");
    }
  }

  if (!inbox) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        data-testid="smtp-test-regenerate"
        onClick={() => setShowRegenerateConfirm(true)}
        className="inline-flex items-center gap-1.5 rounded-md border border-border px-3.5 h-[34px] text-[13.5px] hover:bg-accent bg-muted/70 hover:border-foreground/25"
      >
        <RefreshCw className="h-3 w-3" /> Regenerate credentials
      </button>

      <ConfirmDeleteDialog
        open={showRegenerateConfirm}
        onOpenChange={setShowRegenerateConfirm}
        resourceName={inbox.username}
        resourceLabel="SMTP username"
        title="Regenerate SMTP credentials"
        description="This creates a new username and password. Existing apps using the current credentials will stop working until you update them. Type the current SMTP username below to confirm."
        confirmLabel="Regenerate credentials"
        onConfirm={handleRegenerateConfirm}
        isPending={regenerateCredentials.isPending}
        testId="smtp-test-regenerate-dialog"
      />
    </>
  );
}

function TestSmtpPanel() {
  const [showPassword, setShowPassword] = useState(false);
  const {
    data,
    isLoading,
    isError,
    error: loadError,
    refetch: reload,
    isFetching: reloading,
  } = useSandbox();
  const { enable } = useSandboxMutations();
  const inbox = data?.inbox ?? null;

  async function handleEnable() {
    try {
      await enable.mutateAsync();
      toastSuccess(
        "Sandbox inbox ready — your test SMTP credentials are below.",
      );
    } catch (error) {
      toastError(error, "Could not enable sandbox inbox.");
    }
  }

  async function copyEnv(inbox: SandboxInbox) {
    await navigator.clipboard.writeText(
      `SMTP_HOST=${inbox.smtp_host}\nSMTP_PORT=${inbox.smtp_port}\nSMTP_USER=${inbox.username}\nSMTP_PASS=${inbox.password}\nSMTP_ENCRYPTION=null`,
    );
    toastSuccess("Test SMTP credentials copied.");
  }

  if (isLoading) {
    return <LoadingPanel />;
  }

  if (isError) {
    return (
      <ErrorPanel
        subject="sandbox SMTP credentials"
        error={loadError}
        onRetry={() => void reload()}
        retrying={reloading}
      />
    );
  }

  if (!inbox) {
    return (
      <EmptyPanel
        eyebrow="Test SMTP"
        title="Enable sandbox SMTP"
        description="Get a dedicated test inbox and SMTP credentials on port 587. Messages stay in your workspace — nothing is delivered to real recipients."
        actionLabel={enable.isPending ? "Enabling…" : "Enable test SMTP"}
        actionTestId="smtp-test-enable"
        actionPending={enable.isPending}
        onAction={handleEnable}
      />
    );
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <CredentialCard
        testId="smtp-test"
        title="Test SMTP"
        subtitle={`${inbox.smtp_host} · port ${inbox.smtp_port}`}
        status="active"
        actions={<TestSmtpToolbar />}
        rows={[
          {
            label: "HOST",
            value: inbox.smtp_host,
            onCopy: () => copyValue(inbox.smtp_host, "Host"),
          },
          {
            label: "PORT",
            value: inbox.smtp_port,
            onCopy: () => copyValue(String(inbox.smtp_port), "Port"),
          },
          {
            label: "USERNAME",
            value: inbox.username,
            onCopy: () => copyValue(inbox.username, "Username"),
          },
          {
            label: "PASSWORD",
            value: showPassword ? inbox.password : "••••••••••••••",
            action: (
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-3 w-3" />
                ) : (
                  <Eye className="h-3 w-3" />
                )}
              </button>
            ),
            onCopy: showPassword
              ? () => copyValue(inbox.password, "Password")
              : undefined,
          },
        ]}
        footer={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => copyEnv(inbox)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3.5 h-[34px] text-[12.5px] hover:bg-accent bg-muted/70 hover:border-foreground/25"
            >
              <Copy className="h-3 w-3" /> Copy .env snippet
            </button>
            <Link
              to="/dashboard/inbox"
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3.5 h-[34px] text-[12.5px] hover:bg-accent bg-muted/70 hover:border-foreground/25"
            >
              <Inbox className="h-3 w-3" /> View captured mail
            </Link>
          </div>
        }
      />

      <SnippetSection cred={inbox} />
    </div>
  );
}

function LiveSmtpToolbar() {
  const [showRotateConfirm, setShowRotateConfirm] = useState(false);
  const { data } = useSmtpCredentials();
  const { enable, rotatePassword } = useSmtpCredentialMutations();

  const credential = data?.credential ?? null;
  const liveSendingEnabled = data?.live_sending_enabled ?? false;

  async function handleEnable() {
    try {
      const result = await enable.mutateAsync();
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, "Could not enable live sending.");
    }
  }

  async function handleRotateConfirm() {
    if (!credential) return;

    try {
      const result = await rotatePassword.mutateAsync(credential.id);
      setShowRotateConfirm(false);
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, "Could not rotate SMTP password.");
    }
  }

  if (!data?.can_manage) {
    return null;
  }

  if (!liveSendingEnabled) {
    return (
      <button
        type="button"
        data-testid="smtp-enable"
        disabled={enable.isPending}
        onClick={handleEnable}
        className="inline-flex items-center gap-1.5 rounded-md px-3.5 h-[34px] text-[13.5px] font-medium disabled:opacity-50 border border-primary/60 bg-[hsl(151_75%_22%)] text-white hover:border-primary/80 hover:bg-[hsl(151_75%_26%)]"
      >
        {enable.isPending ? "Enabling…" : "Enable live sending"}
      </button>
    );
  }

  if (!credential) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        data-testid="smtp-rotate"
        onClick={() => setShowRotateConfirm(true)}
        className="inline-flex items-center gap-1.5 rounded-md border border-border px-3.5 h-[34px] text-[13.5px] hover:bg-accent bg-muted/70 hover:border-foreground/25"
      >
        <RefreshCw className="h-3 w-3" /> Rotate password
      </button>

      <ConfirmDeleteDialog
        open={showRotateConfirm}
        onOpenChange={setShowRotateConfirm}
        resourceName={credential.username}
        resourceLabel="SMTP username"
        title="Rotate SMTP password"
        description="Existing apps using the current password will stop working until you update them. Type the SMTP username below to confirm."
        confirmLabel="Rotate password"
        onConfirm={handleRotateConfirm}
        isPending={rotatePassword.isPending}
        testId="smtp-rotate-dialog"
      />
    </>
  );
}

function LiveSmtpPanel() {
  const [showPassword, setShowPassword] = useState(false);
  const {
    data,
    isLoading,
    isError,
    error: loadError,
    refetch: reload,
    isFetching: reloading,
  } = useSmtpCredentials();
  const { enable } = useSmtpCredentialMutations();

  const credential = data?.credential ?? null;
  const liveSendingEnabled = data?.live_sending_enabled ?? false;
  const canManage = data?.can_manage ?? false;
  const password = credential?.password ?? "";

  async function handleEnable() {
    try {
      const result = await enable.mutateAsync();
      toastSuccess(result.message);
    } catch (error) {
      toastError(error, "Could not enable live sending.");
    }
  }

  if (isLoading) {
    return <LoadingPanel />;
  }

  if (isError) {
    return (
      <ErrorPanel
        subject="live SMTP credentials"
        error={loadError}
        onRetry={() => void reload()}
        retrying={reloading}
      />
    );
  }

  return (
    <div className="space-y-4">
      {liveSendingEnabled ? (
        <p className="text-[12.5px] text-muted-foreground">
          Send from a{" "}
          <Link
            to="/dashboard/domains"
            className="text-foreground underline underline-offset-4 hover:text-primary"
          >
            verified domain
          </Link>
          , or from a server IP on your{" "}
          <Link
            to="/dashboard/ip-whitelist"
            className="text-foreground underline underline-offset-4 hover:text-primary"
          >
            IP whitelist
          </Link>
          .
        </p>
      ) : null}

      {!canManage && !(liveSendingEnabled && credential) ? (
        <EmptyState
          framed
          eyebrow="Live SMTP"
          title={liveSendingEnabled ? "This workspace has no SMTP credentials yet" : "Live sending is off"}
          description="Ask a workspace owner or admin to set this up."
        />
      ) : !liveSendingEnabled ? (
        <EmptyPanel
          eyebrow="Live SMTP"
          title="Live sending is off"
          description="Enable live SMTP to get port 2525 credentials for production traffic. Use the Test tab for sandbox capture on port 587."
          actionLabel={enable.isPending ? "Enabling…" : "Enable live sending"}
          actionTestId="smtp-live-enable-inline"
          actionPending={enable.isPending}
          onAction={handleEnable}
        />
      ) : credential ? (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <CredentialCard
            testId={`smtp-row-${credential.id}`}
            title={credential.name}
            subtitle={`${credential.host} · port ${credential.port}${formatAltPorts(credential.alt_ports)}`}
            status={credential.is_active ? "active" : "paused"}
            actions={<LiveSmtpToolbar />}
            rows={[
              {
                label: "HOST",
                value: credential.host,
                onCopy: () => copyValue(credential.host, "Host"),
              },
              {
                label: "PORT",
                value: credential.port,
                onCopy: () => copyValue(String(credential.port), "Port"),
              },
              ...(credential.alt_ports?.length
                ? [
                    {
                      label: "ALT PORTS",
                      value: credential.alt_ports.join(", "),
                      onCopy: () =>
                        copyValue(
                          credential.alt_ports!.join(", "),
                          "Alternate ports",
                        ),
                    },
                  ]
                : []),
              {
                label: "USERNAME",
                value: credential.username,
                onCopy: () => copyValue(credential.username, "Username"),
              },
              {
                label: "PASSWORD",
                value: !canManage
                  ? "Only owners and admins can see this"
                  : showPassword && password
                    ? password
                    : "••••••••••••••",
                action: password ? (
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-muted-foreground hover:text-foreground"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff className="h-3 w-3" />
                    ) : (
                      <Eye className="h-3 w-3" />
                    )}
                  </button>
                ) : null,
                onCopy:
                  showPassword && password
                    ? () => copyValue(password, "Password")
                    : undefined,
              },
            ]}
            footer={
              password ? (
                <button
                  type="button"
                  onClick={() =>
                    copyEnvSnippet(
                      credential.host,
                      credential.port,
                      credential.username,
                      password,
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-md border border-border px-3.5 h-[34px] text-[12.5px] hover:bg-accent bg-muted/70 hover:border-foreground/25"
                >
                  <Copy className="h-3 w-3" /> Copy .env snippet
                </button>
              ) : null
            }
          />
          <SnippetSection cred={credential} />
        </div>
      ) : (
        <EmptyPanel
          eyebrow="Live SMTP"
          title="This workspace has no SMTP credentials yet"
          description="Each workspace has one username and password, shared by its team. Email sent with them counts toward this workspace."
          actionLabel={enable.isPending ? "Creating…" : "Create SMTP credentials"}
          actionTestId="smtp-live-create"
          actionPending={enable.isPending}
          onAction={handleEnable}
        />
      )}
    </div>
  );
}

function CredentialCard({
  testId,
  title,
  subtitle,
  status,
  actions,
  rows,
  footer,
}: {
  testId: string;
  title: string;
  subtitle: string;
  status: "active" | "paused";
  actions?: ReactNode;
  rows: Array<{
    label: string;
    value: string | number;
    action?: ReactNode;
    onCopy?: () => void;
  }>;
  footer?: ReactNode;
}) {
  return (
    <section
      data-testid={testId}
      className="rounded-xl border border-border bg-card"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[15px] font-medium">{title}</h2>
            <StatusBadge status={status} />
          </div>
          <p className="mt-1 truncate font-mono text-[11.5px] text-muted-foreground">
            {subtitle}
          </p>
        </div>
        {actions}
      </div>

      <dl className="divide-y divide-border">
        {rows.map((row) => (
          <KV key={row.label} {...row} />
        ))}
      </dl>

      {footer ? (
        <div className="border-t border-border px-5 py-4">{footer}</div>
      ) : null}
    </section>
  );
}

type SnippetLang = "node" | "laravel" | "python";

const SNIPPET_TABS: { id: SnippetLang; label: string }[] = [
  { id: "node", label: "Node.js" },
  { id: "laravel", label: "Laravel .env" },
  { id: "python", label: "Python" },
];

function SnippetSection({ cred }: { cred: SandboxInbox | SmtpCredential }) {
  const [lang, setLang] = useState<SnippetLang>("node");
  const code = useMemo(() => buildSnippet(lang, cred), [lang, cred]);
  return (
    <section className="rounded-xl border border-border bg-card">
      <div className="border-b border-border px-5 py-4">
        <h2 className="text-[15px] font-medium">Connect your app</h2>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          Keep the password in an environment variable, not in your code.
        </p>
      </div>
      <div className="p-5">
        <CodeBlock
          language={
            lang === "node" ? "js" : lang === "python" ? "python" : "bash"
          }
          code={code}
          tabs={SNIPPET_TABS}
          activeTab={lang}
          onTabChange={(id) => setLang(id as SnippetLang)}
        />
      </div>
    </section>
  );
}

function EmptyPanel({
  eyebrow,
  title,
  description,
  actionLabel,
  actionTestId,
  actionPending,
  onAction,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actionLabel: string;
  actionTestId: string;
  actionPending: boolean;
  onAction: () => void;
}) {
  return (
    <EmptyState
      framed
      eyebrow={eyebrow}
      title={title}
      description={description}
      action={
        <EmptyStateButton
          testId={actionTestId}
          disabled={actionPending}
          onClick={onAction}
        >
          {actionLabel}
        </EmptyStateButton>
      }
    />
  );
}

function LoadingPanel() {
  return (
    <div className="flex justify-center p-12 text-muted-foreground">
      <Loader2 className="h-5 w-5 animate-spin" />
    </div>
  );
}

function ErrorPanel(props: {
  subject: string;
  error: unknown;
  onRetry: () => void;
  retrying: boolean;
}) {
  return (
    <QueryErrorState
      framed
      error={props.error}
      subject={props.subject}
      onRetry={props.onRetry}
      retrying={props.retrying}
    />
  );
}

function KV({
  label,
  value,
  action,
  onCopy,
}: {
  label: string;
  value: string | number;
  action?: ReactNode;
  onCopy?: () => void;
}) {
  return (
    <div className="grid grid-cols-[110px_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3">
      <dt className="text-[12.5px] capitalize text-muted-foreground">
        {label.toLowerCase()}
      </dt>
      <dd className="truncate font-mono text-[13px]">{value}</dd>
      <div className="flex shrink-0 items-center gap-0.5">
        {action}
        {onCopy ? (
          <button
            type="button"
            onClick={onCopy}
            aria-label={`Copy ${label.toLowerCase()}`}
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

async function copyValue(value: string, label: string) {
  await navigator.clipboard.writeText(String(value));
  toastSuccess(`${label} copied.`);
}

async function copyEnvSnippet(
  host: string,
  port: number,
  username: string,
  password: string,
) {
  await navigator.clipboard.writeText(
    `MAIL_MAILER=smtp\nMAIL_HOST=${host}\nMAIL_PORT=${port}\nMAIL_USERNAME=${username}\nMAIL_PASSWORD=${password}\nMAIL_ENCRYPTION=null`,
  );
  toastSuccess("Live SMTP credentials copied.");
}

function formatAltPorts(altPorts?: number[]): string {
  if (!altPorts?.length) {
    return "";
  }

  return ` · alt ${altPorts.join(", ")}`;
}

function buildSnippet(
  lang: SnippetLang,
  cred: SandboxInbox | SmtpCredential,
): string {
  const isTest = "smtp_port" in cred;
  const host = isTest ? cred.smtp_host : cred.host;
  const port = isTest ? cred.smtp_port : cred.port;
  const user = cred.username;
  const from = isTest ? "test@your-app.dev" : "noreply@your-domain.com";
  const subject = isTest ? "Sandbox test" : "Welcome";

  if (lang === "laravel") {
    return `MAIL_MAILER=smtp
MAIL_HOST=${host}
MAIL_PORT=${port}
MAIL_USERNAME=${user}
MAIL_PASSWORD=your-smtp-password
MAIL_ENCRYPTION=null
MAIL_FROM_ADDRESS=${from}`;
  }

  if (lang === "python") {
    return `import os
import smtplib
from email.message import EmailMessage

msg = EmailMessage()
msg["From"] = "${from}"
msg["To"] = "recipient@example.com"
msg["Subject"] = "${subject}"
msg.set_content("Hello from Mailvoidr")

with smtplib.SMTP("${host}", ${port}) as smtp:
    smtp.login("${user}", os.environ["MV_SMTP_PASS"])
    smtp.send_message(msg)`;
  }

  return `import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "${host}",
  port: ${port},
  secure: false,
  ignoreTLS: true,
  auth: { user: "${user}", pass: process.env.MV_SMTP_PASS },
});

await transporter.sendMail({
  from: "${from}",
  to: "recipient@example.com",
  subject: "${subject}",
  html: "<h1>Hello from Mailvoidr</h1>",
});`;
}
