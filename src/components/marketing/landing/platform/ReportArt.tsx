const BARS = [38, 46, 41, 55, 49, 62, 58, 71, 64, 78, 73, 88];

/** Emails sent, growing in from the bottom. */
export function ReportArt({ on }: { on: boolean }) {
  return (
    <div className="flex h-[150px] md:h-[200px] items-end gap-2">
      {BARS.map((height, i) => (
        <span
          key={i}
          className={i === BARS.length - 1 ? "flex-1 rounded-lg bg-primary" : "flex-1 rounded-lg bg-primary/20"}
          style={{ height: on ? `${height}%` : "6%", transition: "height 0.9s cubic-bezier(0.22,1,0.36,1)", transitionDelay: `${i * 45}ms` }}
        />
      ))}
    </div>
  );
}
