import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { TRAY, WELL } from "@/components/avara/styles";
import { cn } from "@/lib/utils";

/** One way to use MailVoidr: a look at the product, what you get, and where to start. */
export function PathCard({ title, body, points, action, children }: {
  title: string;
  body: string;
  points: readonly string[];
  action: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className={cn(TRAY, "flex h-full flex-col p-2.5")}>
      <div aria-hidden className={cn(WELL, "relative h-[300px] overflow-hidden rounded-[1.25rem] p-5 sm:p-7")}>{children}</div>
      <div className="flex flex-1 flex-col px-4 pb-5 pt-7 sm:px-6 sm:pb-6">
        <h3 className="text-[24px] font-medium leading-tight tracking-[-0.03em]">{title}</h3>
        <p className="mt-2.5 max-w-[26rem] text-[15px] leading-relaxed text-muted-foreground">{body}</p>
        <ul className="mb-8 mt-6 space-y-3 text-[14.5px]">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-3">
              <Check className="mt-[3px] h-4 w-4 shrink-0 text-primary" />
              {point}
            </li>
          ))}
        </ul>
        <div className="mt-auto">{action}</div>
      </div>
    </article>
  );
}
