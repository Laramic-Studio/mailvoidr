import { Link } from "react-router-dom";
import { LEGAL_CONTACT } from "@/content/marketing/legal";
import { FOOTER_LINKS } from "@/content/marketing/nav";
import { useApiStatus } from "@/hooks/useApiStatus";
import { Wordmark } from "./wordmark/Wordmark";
import { useCurtain } from "./useCurtain";

const LINK = "rounded-sm outline-none transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/60";

/** The footer of every marketing page. It waits behind the page, which lifts off it like a curtain. */
export function CurtainFooter() {
  const { statusLabel, statusClass } = useApiStatus();
  const curtain = useCurtain();

  return (
    <footer {...curtain} data-testid="curtain-footer" className="mkt-dark dark sticky bottom-0 -mt-px overflow-hidden bg-[#181818] pt-14 text-white">
      <div className="mx-auto max-w-[1400px] px-5 pt-12 md:px-10 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-20">
          <div>
            <p className="max-w-[17ch] text-balance text-[clamp(1.75rem,2.9vw,2.6rem)] leading-[1.1] tracking-[-0.035em]">
              Every email you send, all in one place.
            </p>
            <p className="mt-5 text-[15px] text-white/70">
              Questions? Write to{" "}
              <a href={`mailto:${LEGAL_CONTACT.support}`} className={`text-white underline decoration-white/30 underline-offset-4 hover:decoration-white ${LINK}`}>
                {LEGAL_CONTACT.support}
              </a>
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-9 sm:grid-cols-3 lg:gap-x-20">
            {FOOTER_LINKS.map(({ title, links }) => (
              <div key={title}>
                <h2 className="text-[14px] text-white/60">{title}</h2>
                <ul className="mt-3 space-y-2 text-[15px] text-white/90">
                  {links.map(({ to, label }) => (
                    <li key={to}>
                      <Link to={to} className={LINK}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-white/70">
          <span>© {new Date().getFullYear()} Mailvoidr</span>
          {/* PeerPush looks for this badge on the homepage. Keep it up until our launch day there. */}
          <a href="https://peerpush.com/p/mailvoidr" target="_blank" rel="noopener" className={LINK}>
            <img src="https://peerpush.com/p/mailvoidr/badge.png" alt="Mailvoidr on PeerPush" width={230} height={65} loading="lazy" className="h-auto w-[180px]" />
          </a>
          <Link to="/status" className={`inline-flex items-center gap-2 ${LINK}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${statusClass}`} />
            {statusLabel}
          </Link>
        </div>
        <div className="mt-[clamp(2.5rem,5vw,4.5rem)]">
          <Wordmark />
        </div>
      </div>
    </footer>
  );
}
