import { useEffect, useRef, useState } from "react";

/**
 * Counts up to a number when it first renders and tweens between values when
 * it changes. Accepts preformatted strings like "12,345", "98.2%" or "$1.2k":
 * the first number is animated and the text around it is kept as is. Anything
 * without a number (e.g. "—") renders unchanged.
 */
const NUMBER_RE = /-?\d[\d,]*(?:\.\d+)?/;

function parse(value: string | number) {
  const text = String(value);
  const match = text.match(NUMBER_RE);
  if (!match || match.index === undefined) return null;
  const raw = match[0];
  const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
  return {
    prefix: text.slice(0, match.index),
    suffix: text.slice(match.index + raw.length),
    target: Number(raw.replace(/,/g, "")),
    decimals,
    grouped: raw.includes(","),
  };
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

export function AnimatedNumber({
  value,
  duration = 900,
  className,
}: {
  value: string | number;
  duration?: number;
  className?: string;
}) {
  const parsed = parse(value);
  const [display, setDisplay] = useState(() =>
    parsed && !prefersReducedMotion() ? 0 : parsed?.target ?? 0,
  );
  const fromRef = useRef(display);
  const target = parsed?.target;

  useEffect(() => {
    if (target === undefined || !Number.isFinite(target)) return;
    if (prefersReducedMotion()) {
      setDisplay(target);
      fromRef.current = target;
      return;
    }
    const from = fromRef.current;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const next = from + (target - from) * easeOutExpo(t);
      setDisplay(next);
      fromRef.current = next;
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  if (!parsed) return <span className={className}>{value}</span>;

  const formatted = display.toLocaleString(undefined, {
    minimumFractionDigits: parsed.decimals,
    maximumFractionDigits: parsed.decimals,
    useGrouping: parsed.grouped || Math.abs(parsed.target) >= 1000,
  });

  return (
    <span className={className} style={{ fontVariantNumeric: "tabular-nums" }}>
      <span className="sr-only">{String(value)}</span>
      <span aria-hidden>
        {parsed.prefix}
        {formatted}
        {parsed.suffix}
      </span>
    </span>
  );
}
