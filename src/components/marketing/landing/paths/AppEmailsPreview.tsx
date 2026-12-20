import { StatusPill } from "@/components/avara/StatusPill";
import { TRAY } from "@/components/avara/styles";
import { cn } from "@/lib/utils";

const ROWS = [
  ["Your receipt for December", "ada@example.com", "delivered"],
  ["Reset your password", "grace@example.com", "delivered"],
  ["Joan invited you to the team", "alan@example.com", "sent"],
  ["Your order has shipped", "linus@example.com", "delivered"],
  ["Confirm your email address", "ken@example.com", "queued"],
] as const;

/** The latest emails from an app, as the dashboard's email logs show them. */
export function AppEmailsPreview() {
  return (
    <div className={cn(TRAY, "mx-auto h-[400px] max-w-[460px] px-5 pt-5")}>
      <p className="text-[15px] font-medium tracking-tight">Email logs</p>
      <ul className="mt-2 divide-y divide-border/60">
        {ROWS.map(([subject, to, status]) => (
          <li key={to} className="flex items-center justify-between gap-4 py-2.5">
            <span className="min-w-0">
              <span className="block truncate text-[13.5px]">{subject}</span>
              <span className="block truncate text-[12px] text-muted-foreground">{to}</span>
            </span>
            <StatusPill status={status} />
          </li>
        ))}
      </ul>
    </div>
  );
}
