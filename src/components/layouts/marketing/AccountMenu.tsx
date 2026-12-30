import { LayoutDashboard } from "lucide-react";
import { Link } from "react-router-dom";
import { UserAvatar } from "@/components/BoringAvatar";
import { MarketingButton } from "@/components/marketing/MarketingButton";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { useAuth } from "@/hooks/useAuth";

type User = ReturnType<typeof useAuth>["user"];

/** Header buttons for someone already signed in. */
export function AccountMenu({ user, onSignOut }: { user: User; onSignOut: () => void }) {
  return (
    <>
      <MarketingButton to="/dashboard" size="sm" data-testid="nav-dashboard-btn" className="hidden sm:inline-flex">
        <LayoutDashboard className="h-3.5 w-3.5" />
        Dashboard
      </MarketingButton>
      <DropdownMenu>
        <DropdownMenuTrigger data-testid="nav-user-menu" aria-label="Your account" className="flex shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary/50">
          {user?.avatar_url ? (
            <Avatar className="h-9 w-9">
              <AvatarImage src={user.avatar_url} alt={user.name} />
            </Avatar>
          ) : (
            <UserAvatar name={user?.email ?? user?.name ?? "user"} size={36} />
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <div className="px-3 py-2">
            <p className="text-[13.5px] font-medium">{user?.name ?? "Account"}</p>
            <p className="truncate text-[12.5px] text-muted-foreground">{user?.email}</p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link to="/dashboard">Dashboard</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link to="/dashboard/settings">Settings</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onSignOut}>Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
