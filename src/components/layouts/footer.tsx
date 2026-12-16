import { useMemo } from "react";
import { DotMatrix, padRows } from "@/components/marketing/DotMatrix";
import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { LEGAL_CONTACT } from "@/content/marketing/legal";
import { DottedEnvelope } from "@/components/connect/HalftoneScene";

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

const PAD_X = 6;
const PAD_Y = 4;

/** The wordmark's lit cells as rows of "1"/"0", padded with blank cells. */
function wordRows(word: string) {
  const letters = word.split("").filter((c) => GLYPHS[c]);
  const rows = Array.from({ length: 7 }, (_, y) => letters.map((c) => GLYPHS[c][y]).join("0"));
  return padRows(rows, PAD_X, PAD_Y);
}

/**
 * The wordmark, large, fading out on every side, with the connect page's motion mixed in:
 * a dotted paper plane glides over the last letter and a few dotted envelopes fly across. The mouse still lights the dots under it.
 */
function Wordmark() {
  const rows = useMemo(() => wordRows("MAILVOIDR"), []);
  return (
    <div className="relative">
      <style>{`
        @keyframes ft-fly { from { transform: translateX(-10vw); } to { transform: translateX(110vw); } }
        @keyframes ft-bob { 0%, 100% { transform: translateY(0) rotate(-4deg); } 50% { transform: translateY(-8px) rotate(3deg); } }
        @keyframes ft-glide { 0%, 100% { transform: translate(-30%, -70%); } 50% { transform: translate(-22%, -88%); } }
        .ft-flock { position: absolute; left: 0; top: 30%; pointer-events: none; animation: ft-fly 34s linear infinite; animation-delay: -9s; }
        .ft-flock svg { position: absolute; animation: ft-bob 3.2s ease-in-out infinite; }
        .ft-plane { animation: ft-glide 4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .ft-flock { animation: none; transform: translateX(40vw); }
          .ft-flock svg, .ft-plane { animation: none; }
        }
      `}</style>
      <DotMatrix
        rows={rows}
        litOpacity={0.22}
        className="[mask-image:radial-gradient(ellipse_at_center,#000_40%,transparent_75%)]"
      />
      <svg
        viewBox="0 0 24 24"
        className="ft-plane pointer-events-none absolute right-[2%] top-[14%] w-[5vw] min-w-8 max-w-20"
        aria-hidden
      >
        <g fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"
            strokeDasharray="0.01 1.9"
          />
          <path d="m21.854 2.147-10.94 10.939" strokeOpacity="0.55" strokeDasharray="0.01 1.9" />
        </g>
      </svg>
      <div className="ft-flock" aria-hidden>
        <DottedEnvelope className="w-10" style={{ left: 0, top: 22 }} />
        <DottedEnvelope className="w-7" style={{ left: 52, top: 0, animationDelay: "-1.1s" }} />
        <DottedEnvelope className="w-6" style={{ left: 94, top: 32, animationDelay: "-2.2s" }} />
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

      <div className="w-full overflow-hidden">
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
