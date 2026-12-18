import { create } from "zustand";
import { sessionStore, WORKSPACE_STORAGE_KEY } from "@/lib/auth-storage";
import type { Workspace } from "@/types";

interface WorkspaceStore {
  workspace: Workspace | null;
  workspaceId: string | null;
  hydrate: () => void;
  setWorkspace: (workspace: Workspace) => void;
  clearWorkspace: () => void;
}

export const useWorkspaceStore = create<WorkspaceStore>((set) => ({
  workspace: null,
  workspaceId: null,
  hydrate: () => {
    set({ workspaceId: sessionStore().getItem(WORKSPACE_STORAGE_KEY) });
  },
  setWorkspace: (workspace) => {
    sessionStore().setItem(WORKSPACE_STORAGE_KEY, workspace.id);
    set({ workspace, workspaceId: workspace.id });
  },
  clearWorkspace: () => {
    sessionStore().removeItem(WORKSPACE_STORAGE_KEY);
    set({ workspace: null, workspaceId: null });
  },
}));
