import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/** The logo is an unfolded envelope: top flap, body, bottom flap. */
export const MARK = {
  top: "M96 123 195 24Q256-24 317 24l99 99h-50q-24 0-38 13l-62 68q-10 12-20 0l-62-68q-14-13-38-13Z",
  body: "M76 141h70q15 1 25 11l67 70q18 17 36 0l67-70q10-10 25-11h70l58 58q36 57 0 114l-58 58h-70q-15-1-25-11l-67-70q-18-17-36 0l-67 70q-10 10-25 11H76l-58-58q-36-57 0-114Z",
  bottom: "M96 389 195 488q61 48 122 0l99-99h-50q-24 0-38-13l-62-68q-10-12-20 0l-62 68q-14 13-38 13Z",
};

export function Mark({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-2 -4 516 520" fill="currentColor" aria-hidden className={className} style={style}>
      <path d={MARK.top} />
      <path d={MARK.body} />
      <path d={MARK.bottom} />
    </svg>
  );
}

export function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useSeen<T extends Element>(margin = "-12% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}

export function Rise({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className={cn("rise", seen && "in", className)} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

type BtnProps = { to: string; children: ReactNode; tone?: "mint" | "fog" | "ink" | "tray" | "line"; small?: boolean; className?: string };
export function Btn({ to, children, tone = "mint", small, className }: BtnProps) {
  return (
    <Link to={to} className={cn("btn", `btn-${tone}`, small && "btn-sm", className)}>
      {children}
    </Link>
  );
}

export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function copy(text: string) {
    void navigator.clipboard?.writeText(text).then(() => {
      setCopied(text);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1600);
    });
  }
  return { copied, copy };
}

export function CopyIcon({ done, className }: { done: boolean; className?: string }) {
  const I = done ? Check : Copy;
  return <I aria-hidden strokeWidth={1.75} className={cn("h-4 w-4 shrink-0", className)} />;
}

/** Circular cancellation mark with wavy killer bars. */
export function Postmark({ top = "Mailvoidr", mid, bottom = "", className, style }: { top?: string; mid: string; bottom?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 250 120" fill="none" stroke="currentColor" aria-hidden className={className} style={style}>
      <circle cx="60" cy="60" r="56" strokeWidth="3" />
      <circle cx="60" cy="60" r="38" strokeWidth="1.5" />
      <path id="pm-top" d="M14.500 60a45.500 45.500 0 0 1 91 0" stroke="none" />
      <path id="pm-bot" d="M10 60a50 50 0 0 0 100 0" stroke="none" />
      <g fill="currentColor" stroke="none" fontFamily="'Martian Mono', monospace" textAnchor="middle">
        <text fontSize="10" fontWeight="600">
          <textPath href="#pm-top" startOffset="50%">{top}</textPath>
        </text>
        <text fontSize="10" fontWeight="600">
          <textPath href="#pm-bot" startOffset="50%">{bottom}</textPath>
        </text>
        <text x="60" y="64.500" fontSize={mid.length > 8 ? 10 : 12.5} fontWeight="700">{mid}</text>
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} strokeWidth="3" d={`M${116 - Math.abs(i - 2) * 5} ${30 + i * 15}q11-9 22 0t22 0 22 0 22 0 22 0 22 0`} />
      ))}
    </svg>
  );
}

/** Deterministic Code-39-looking bars. Decorative. */
export function Barcode({ seed, className }: { seed: string; className?: string }) {
  const bars: ReactNode[] = [];
  let x = 0;
  let h = 7;
  for (let i = 0; i < 62; i++) {
    h = (h * 31 + seed.charCodeAt(i % seed.length)) % 997;
    const w = 1 + (h % 3);
    bars.push(<rect key={i} x={x} y="0" width={w} height="40" />);
    x += w + 1 + ((h >> 2) % 3);
  }
  return (
    <svg viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" fill="currentColor" aria-hidden className={className}>
      {bars}
    </svg>
  );
}
