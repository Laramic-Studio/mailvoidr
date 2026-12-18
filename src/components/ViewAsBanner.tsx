import { useAuth } from "@/hooks/useAuth";
import { isViewingAs, stopViewingAs, VIEW_AS_PATH } from "@/lib/auth-storage";

/** Shown only in an admin's "Log in as user" tab. Customers never see it. */
export function ViewAsBanner() {
  const { user } = useAuth();

  if (!isViewingAs()) return null;

  const end = () => {
    stopViewingAs();
    window.close();
    // Browsers may refuse to close the tab.
    window.location.replace(VIEW_AS_PATH);
  };

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-[100] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-full border border-amber-500/40 bg-background py-1.5 pl-4 pr-1.5 text-[13px] shadow-lg"
    >
      <span className="truncate">
        Viewing as <strong className="font-medium">{user?.email ?? "…"}</strong> · view only
      </span>
      <button
        type="button"
        onClick={end}
        className="shrink-0 rounded-full bg-amber-500 px-3 py-1 font-medium text-black hover:bg-amber-400"
      >
        Exit
      </button>
    </div>
  );
}
