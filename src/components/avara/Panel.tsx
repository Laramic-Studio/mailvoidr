import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TRAY } from "./styles";

/** A raised card with a title, an optional line under it, and room for a link or control on the right. */
export function Panel({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={title} className={cn(TRAY, "flex min-w-0 flex-col", className)}>
      <header className="flex min-h-9 items-center justify-between gap-4 px-6 pb-4 pt-5">
        <div className="min-w-0">
          <h2 className="text-[15px] font-medium tracking-tight">{title}</h2>
          {description && <p className="mt-0.5 text-[13px] tabular-nums text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
