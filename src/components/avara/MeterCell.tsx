/** A number in a table with a thin bar showing its size next to the largest row. */
export function MeterCell({ value, max }: { value: number; max: number }) {
  return (
    <span className="flex items-center gap-3 tabular-nums">
      <span className="min-w-[2.5rem]">{value.toLocaleString()}</span>
      <span aria-hidden className="hidden h-1.5 w-full max-w-[6rem] overflow-hidden rounded-full bg-foreground/[0.06] sm:block">
        <span className="grow-x block h-full rounded-full bg-primary" style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }} />
      </span>
    </span>
  );
}
