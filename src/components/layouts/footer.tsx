import { useMemo } from "react";
import { DotMatrix, padRows } from "@/components/marketing/DotMatrix";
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

const PAD_X = 10;
const PAD_Y = 4;

/** The wordmark's lit cells as rows of "1"/"0", padded with blank cells. */
function wordRows(word: string) {
  const letters = word.split("").filter((c) => GLYPHS[c]);
  const rows = Array.from({ length: 7 }, (_, y) => letters.map((c) => GLYPHS[c][y]).join("0"));
  return padRows(rows, PAD_X, PAD_Y);
}

function Wordmark() {
  const rows = useMemo(() => wordRows("MAILVOIDR"), []);
  return <DotMatrix rows={rows} className="[mask-image:radial-gradient(ellipse_at_center,#000_40%,transparent_80%)]" />;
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
