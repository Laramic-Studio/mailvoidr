import { useTheme } from "next-themes";
import { Link } from "react-router-dom";
import { Logo } from "@/components/Logo";
import { FooterWordmark } from "@/components/layouts/FooterWordmark";
import { LEGAL_CONTACT } from "@/content/marketing/legal";

/* ---------- footer ---------- */

const Footer = ({
  statusClass,
  statusLabel,
  forceDark,
}: {
  statusClass: string;
  statusLabel: string;
  forceDark?: boolean;
}) => {
  const { resolvedTheme } = useTheme();
  const dark = forceDark ?? resolvedTheme !== "light";
  return (
    <footer className="relative overflow-hidden">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center px-5 pt-20 text-center md:px-10 md:pt-24">
        <Logo className="text-lg" />
        <p className="mt-4 max-w-[44ch] text-[14.5px] leading-relaxed text-muted-foreground">
          Every email you send in one place, with a record of what
          happened to every one.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[13px] text-muted-foreground">
          <span>© {new Date().getFullYear()} Mailvoidr</span>
          <span aria-hidden>·</span>
          <Link to="/changelog" className="transition-colors hover:text-foreground">
            What&apos;s new
          </Link>
          <span aria-hidden>·</span>
          <Link to="/compare" className="transition-colors hover:text-foreground">
            Compare
          </Link>
          <span aria-hidden>·</span>
          <Link to="/careers" className="transition-colors hover:text-foreground">
            Careers
          </Link>
          <span aria-hidden>·</span>
          <Link 
            to="/privacy"
            className="transition-colors hover:text-foreground"
          >
            Privacy
          </Link>
          <span aria-hidden>·</span>
          <Link to="/terms" className="transition-colors hover:text-foreground">
            Terms
          </Link>
          <span aria-hidden>·</span>
          <a
            href={`mailto:${LEGAL_CONTACT.support}`}
            className="underline transition-colors decoration-border underline-offset-4 hover:text-foreground"
          >
            {LEGAL_CONTACT.support}
          </a>
          <span aria-hidden>·</span>
          <Link
            to="/status"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
          >
            <span className={`h-1.5 w-1.5 rounded-full ${statusClass}`} />
            {statusLabel}
          </Link>
        </div>
      </div>

      <div className="w-full overflow-hidden">
        {/* Keyed so the canvases re-read their colours when the theme flips. */}
        <FooterWordmark key={dark ? "dark" : "light"} dark={dark} />
      </div>

      {/* <div className="mx-auto flex max-w-[1400px] items-center justify-between px-5 pb-6 font-code text-[11px] uppercase tracking-[0.12em] text-muted-foreground md:px-10">
        <Link to="/privacy" className="transition-colors hover:text-foreground">
          Privacy
        </Link>
        <Link to="/terms" className="transition-colors hover:text-foreground">
          Terms
        </Link>
      </div> */}
    </footer>
  );
};

export default Footer;
