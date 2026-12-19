import { OnboardingShell, shellCardClass } from "@/components/layouts/OnboardingShell";
import { SectionLabel } from "@/components/marketing/landing/RevealText";
import { authInputClass } from "@/components/auth/AuthField";
import { marketingButtonClass } from "@/components/marketing/MarketingButton";
import { cn } from "@/lib/utils";
import { SubmitButton } from "@/components/SubmitButton";
import { DisabledWithTooltip } from "@/components/DisabledWithTooltip";
import { useAuth } from "@/hooks/useAuth";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import {
  formatWorkspaceRole,
  useWorkspaceMutations,
  useWorkspaces,
  workspaceInitials,
} from "@/hooks/useWorkspaces";
import { enterWorkspace } from "@/lib/enter-workspace";
import { toastError } from "@/lib/toast";
import { Plus, ChevronRight, LogOut, Loader2, ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function WorkspaceSelect() {
  const nav = useNavigate();
  const { logout } = useAuth();
  const { workspaces, isLoading, isError, data } = useWorkspaces();
  const quota = data?.meta?.owned_workspaces;
  const canCreate = !isLoading && (quota?.can_create ?? false);
  const { switchWorkspace, createWorkspace } = useWorkspaceMutations();
  const { loading: switching, run } = useAsyncAction();
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");

  async function handleSelect(workspaceId: string) {
    await run(async () => {
      await switchWorkspace.mutateAsync(workspaceId);
      enterWorkspace(workspaceId);
    }, { fallbackMessage: "Could not switch workspace" });
  }

  async function handleLogout() {
    await logout();
    nav("/login");
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!canCreate || !newName.trim()) return;

    setCreating(true);
    try {
      const { workspace } = await createWorkspace.mutateAsync({ name: newName.trim() });
      enterWorkspace(workspace.id);
    } catch (err) {
      toastError(err, "Could not create workspace");
    } finally {
      setCreating(false);
    }
  }

  return (
    <OnboardingShell
      right={
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 text-[13px] text-white/45 transition-colors hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </button>
      }
    >
      <div className="mx-auto max-w-lg px-6 py-16 sm:py-24">
        <SectionLabel>Workspaces</SectionLabel>
        <h1 className="mt-3">Choose a workspace</h1>
        <p className="mt-2">Pick which workspace to open. You can switch anytime from the dashboard.</p>

        {isLoading ? (
          <div className="mt-12 flex justify-center text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : isError ? (
          <p className="mt-8 text-sm text-destructive">Could not load workspaces.</p>
        ) : (
          <div className={cn(shellCardClass, "mt-8 divide-y divide-[#232323] overflow-hidden")}>
            {workspaces.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => handleSelect(w.id)}
                disabled={switching}
                data-testid={`workspace-${w.slug}`}
                className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-[#1c1c1c] disabled:opacity-60"
              >
                <div className="h-9 w-9 rounded-md border border-primary/40 bg-primary/10 text-primary inline-flex items-center justify-center font-mono text-[12px]">
                  {workspaceInitials(w.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-medium">{w.name}</div>
                  <div className="text-[11.5px] text-muted-foreground font-mono">
                    {formatWorkspaceRole(w.role)}
                    {w.use_case ? ` · ${w.use_case}` : ""}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}

            <form onSubmit={handleCreate} className="p-4 space-y-3" data-testid="workspace-create-form">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-md border border-dashed border-[#3a3a3a] inline-flex items-center justify-center shrink-0">
                  <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="mb-1.5 block text-[13px] font-medium text-white/70" htmlFor="new-workspace-name">New workspace</label>
                  <input
                    id="new-workspace-name"
                    data-testid="workspace-create-name"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Team or project name"
                    disabled={!canCreate || creating || switching}
                    className={cn(authInputClass, "bg-[#111]")}
                  />
                </div>
              </div>
              {quota?.limit != null && canCreate && (
                <p className="text-[11.5px] text-muted-foreground">
                  {quota.used} of {quota.limit} workspaces used on your {quota.plan_slug} plan.
                </p>
              )}
              {canCreate && quota && quota.plan_slug !== "free" ? (
                <p className="text-[12.5px] text-white/70">
                  A new workspace starts on the Free plan. Your paid plan stays with the workspace you bought it for.
                </p>
              ) : null}
              {canCreate ? (
                <SubmitButton
                  type="submit"
                  data-testid="workspace-create"
                  loading={creating}
                  loadingText="Creating…"
                  disabled={!newName.trim() || switching}
                  className="w-full"
                >
                  Create workspace
                </SubmitButton>
              ) : (
                <DisabledWithTooltip
                  tooltip={quota?.blocked_reason ?? "You cannot create another workspace on your current plan."}
                >
                  <button
                    type="submit"
                    data-testid="workspace-create"
                    disabled
                    aria-disabled
                    className={marketingButtonClass("primary", "md", "w-full cursor-not-allowed opacity-60")}
                  >
                    Create workspace
                  </button>
                </DisabledWithTooltip>
              )}
              {!canCreate && !isLoading && (
                <Link
                  to="/dashboard/billing"
                  className="inline-flex items-center gap-1.5 text-[12.5px] text-primary hover:underline"
                >
                  View upgrade options
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </form>
          </div>
        )}
      </div>
    </OnboardingShell>
  );
}
