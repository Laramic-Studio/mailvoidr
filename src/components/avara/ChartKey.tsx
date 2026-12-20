/** Names the colours of a chart with more than one measure. `dot` is a Tailwind background class. */
export function ChartKey({ items }: { items: { label: string; dot: string }[] }) {
  return (
    <ul className="flex shrink-0 flex-wrap justify-end gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground">
      {items.map(({ label, dot }) => (
        <li key={label} className="flex items-center gap-2">
          <span aria-hidden className={`h-2 w-2 rounded-full ${dot}`} />
          {label}
        </li>
      ))}
    </ul>
  );
}
