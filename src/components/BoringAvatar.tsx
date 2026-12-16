import Avatar from "boring-avatars";
import { cn } from "@/lib/utils";

/** Greens around the app's primary, plus warm neutrals, so avatars sit with the UI. */
const PALETTE = ["#0f3d2a", "#1f7a50", "#34d385", "#a7f0c9", "#e8e4dc"];

/** A person's avatar: a round "beam" face made from their name or email. */
export function UserAvatar({ name, size = 32, className }: { name: string; size?: number; className?: string }) {
  return (
    <span className={cn("inline-block shrink-0 overflow-hidden rounded-full", className)} style={{ width: size, height: size }}>
      <Avatar name={name || "user"} variant="beam" colors={PALETTE} size={size} title={false} />
    </span>
  );
}

/** A workspace's logo: a square "marble" pattern made from its id or name, with rounded corners. */
export function WorkspaceAvatar({ seed, size = 28, className }: { seed: string; size?: number; className?: string }) {
  return (
    <span className={cn("inline-block shrink-0 overflow-hidden rounded-md", className)} style={{ width: size, height: size }}>
      <Avatar name={seed || "workspace"} variant="marble" colors={PALETTE} size={size} square title={false} />
    </span>
  );
}
