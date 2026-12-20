export interface TooltipRow {
  label: string;
  value: string;
  /** A Tailwind background class for the dot. */
  dot: string;
}

/** The floating card a chart shows for the point under the pointer. */
export function TrendTooltip({ title, rows }: { title: string; rows: TooltipRow[] }) {
  return (
    <div className="min-w-[10rem] rounded-[1.1rem] bg-popover px-4 py-3 text-[12.5px] text-popover-foreground shadow-[0_16px_32px_-16px_rgb(0_0_0/0.3)] ring-1 ring-black/[0.05] dark:ring-border/60">
      <p className="font-medium">{title}</p>
      <dl className="mt-2 space-y-1.5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center gap-2">
            <span aria-hidden className={`h-2 w-2 rounded-full ${row.dot}`} />
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="ml-auto pl-4 font-medium tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
