import { statusTone, type StatusTone } from "@/components/StatusBadge";
import { cn } from "@/lib/utils";

const TONE: Record<StatusTone, string> = {
  success: "bg-primary/10 text-emerald-700 dark:text-primary",
  warn: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  error: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
  info: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  neutral: "bg-foreground/[0.06] text-foreground",
};

/** A tinted status chip with a dot. Adapted from Avara UI (MIT). */
export function StatusPill({
  status,
  label,
  tone = statusTone(status),
}: {
  status: string;
  /** What it says, when that is not the status word itself. */
  label?: string;
  tone?: StatusTone;
}) {
  return (
    <span
      data-testid={`status-badge-${status}`}
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium", !label && "capitalize", TONE[tone])}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {label ?? status}
    </span>
  );
}
