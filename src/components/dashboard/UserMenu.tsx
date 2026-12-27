import { CreditCard, LayoutGrid, LifeBuoy, LogOut, Settings, Users } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { FOCUS } from "@/components/avara/styles";
import { UserAvatar } from "@/components/BoringAvatar";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/dashboard/settings", label: "Profile settings", icon: Settings },
  { to: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { to: "/dashboard/teams", label: "Team", icon: Users },
  { to: "/workspaces", label: "Switch workspace", icon: LayoutGrid },
  { to: "/dashboard/support", label: "Get support", icon: LifeBuoy },
];

export function UserMenu() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const signOut = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger data-testid="user-menu-trigger" aria-label="Your account" className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full transition-transform duration-300 active:scale-95", FOCUS)}>
        {user?.avatar_url ? (
          <Avatar className="h-9 w-9">
            <AvatarImage src={user.avatar_url} alt="" />
          </Avatar>
        ) : (
          <UserAvatar name={user?.email ?? user?.name ?? "user"} size={36} />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60">
        <div className="px-3 pb-2 pt-2">
          <p className="truncate text-[13.5px] font-medium">{user?.name ?? "Account"}</p>
          <p className="truncate text-[12.5px] text-muted-foreground">{user?.email}</p>
        </div>
        <DropdownMenuSeparator />
        {LINKS.map(({ to, label, icon: Icon }) => (
          <DropdownMenuItem key={to} asChild>
            <Link to={to}>
              <Icon />
              {label}
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => void signOut()}>
          <LogOut />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
