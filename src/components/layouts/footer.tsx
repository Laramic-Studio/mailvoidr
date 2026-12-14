import { useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { LEGAL_CONTACT } from "@/content/marketing/legal";

/* ---------- the wordmark, drawn as a dot matrix ---------- */

const GLYPHS: Record<string, string[]> = {
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
};

const CELL = 14;
const DOT = 10;
const PAD_X = 10;
const PAD_Y = 4;

function wordDots(word: string) {
  const letters = word.split("").filter((c) => GLYPHS[c]);
  const cols = letters.length * 5 + (letters.length - 1) + PAD_X * 2;
  const rows = 7 + PAD_Y * 2;
  const lit = new Set<string>();
  letters.forEach((c, i) => {
    const x0 = PAD_X + i * 6;
    GLYPHS[c].forEach((row, y) => row.split("").forEach((b, x) => b === "1" && lit.add(`${x0 + x},${PAD_Y + y}`)));
  });
  const dots: { x: number; y: number; lit: boolean }[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) dots.push({ x, y, lit: lit.has(`${x},${y}`) });
  return { dots, cols, rows };
}

function Wordmark() {
  const { dots, cols, rows } = useMemo(() => wordDots("MAILVOIDR"), []);
  const glowRef = useRef<HTMLDivElement>(null);
  const w = cols * CELL;
  const h = rows * CELL;
  const inset = (CELL - DOT) / 2;

  // A soft green light follows the pointer across the dots. Written to CSS vars, no re-render.
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const g = glowRef.current;
    if (!g || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    g.style.setProperty("--mx", `${e.clientX - r.left}px`);
    g.style.setProperty("--my", `${e.clientY - r.top}px`);
    g.style.opacity = "1";
  }
  function onLeave() {
    if (glowRef.current) glowRef.current.style.opacity = "0";
  }

  const grid = (fill: string, litOpacity: number, offOpacity: number) => (
    <svg viewBox={`0 0 ${w} ${h}`} className="block w-full">
      {dots.map((d, i) => (
        <rect
          key={i}
          x={d.x * CELL + inset}
          y={d.y * CELL + inset}
          width={DOT}
          height={DOT}
          rx={2.5}
          fill={fill}
          fillOpacity={d.lit ? litOpacity : offOpacity}
        />
      ))}
    </svg>
  );

  return (
    <div
      aria-hidden
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative select-none [mask-image:radial-gradient(ellipse_at_center,#000_40%,transparent_80%)]"
    >
      <div className="text-foreground">{grid("currentColor", 0.16, 0.04)}</div>
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [mask-image:radial-gradient(circle_110px_at_var(--mx)_var(--my),#000,transparent)]"
      >
        {grid("hsl(var(--primary))", 0.9, 0.3)}
      </div>
    </div>
  );
}

/* ---------- footer ---------- */

const Footer = ({
  statusClass,
  statusLabel,
}: {
  MARKETING_SOCIAL?: { github: string; x: string };
  MARKETING_NAV?: readonly { to: string; label: string }[];
  statusClass: string;
  statusLabel: string;
  apiHealthy?: boolean;
  forceDark?: boolean;
}) => {
  return (
    <footer className="relative overflow-hidden">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center px-5 pt-20 text-center md:px-10 md:pt-24">
        <Link to="/" aria-label="Mailvoidr home" className="inline-flex">
          <Logo className="text-lg" />
        </Link>
        <p className="mt-4 max-w-[44ch] text-[14.5px] leading-relaxed text-muted-foreground">
          Send from a REST API, test in a sandbox inbox, and trace every delivery from request to inbox.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 font-code text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
          <span>© {new Date().getFullYear()} Mailvoidr</span>
          <span aria-hidden>·</span>
          <a
            href={`mailto:${LEGAL_CONTACT.support}`}
            className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
          >
            {LEGAL_CONTACT.support}
          </a>
          <span aria-hidden>·</span>
          <Link to="/status" className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground">
            <span className={`h-1.5 w-1.5 rounded-full ${statusClass}`} />
            {statusLabel}
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-[1400px]">
        <Wordmark />
      </div>

      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 pb-6 font-code text-[11px] uppercase tracking-[0.12em] text-muted-foreground md:px-10">
        <Link to="/privacy" className="transition-colors hover:text-foreground">
          Privacy
        </Link>
        <Link to="/terms" className="transition-colors hover:text-foreground">
          Terms
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
