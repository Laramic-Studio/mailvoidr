import { TRAY } from "./styles";
import { cn } from "@/lib/utils";

/** A few headline numbers in raised cards. */
export function StatRow({ stats }: { stats: readonly { label: string; value: number }[] }) {
  return (
    <dl className="mb-5 grid grid-cols-3 gap-3 sm:gap-4">
      {stats.map(({ label, value }) => (
        <div key={label} className={cn(TRAY, "flex flex-col rounded-[1.25rem] px-4 py-4 sm:rounded-[1.5rem] sm:px-6 sm:py-5")}>
          <dt className="text-[12.5px] text-muted-foreground sm:text-[13px]">{label}</dt>
          <dd className="mt-auto pt-1.5 text-2xl font-medium tabular-nums tracking-tight">{value.toLocaleString()}</dd>
        </div>
      ))}
    </dl>
  );
}
