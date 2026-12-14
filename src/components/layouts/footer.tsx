import { ArrowRight, ArrowUpRight } from "lucide-react";
import { GitHubLight, GitHubDark, XDark, XLight } from "developer-icons";
import { useTheme } from "next-themes";
import { Link } from "react-router-dom";
import { LEGAL_CONTACT } from "@/content/marketing/legal";

type FooterLink = { label: string; to: string };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Features", to: "/features" },
      { label: "Pricing", to: "/pricing" },
      { label: "Enterprise", to: "/enterprise" },
      { label: "Status", to: "/status" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Docs", to: "/docs" },
      { label: "Quickstart", to: "/docs/quickstart" },
      { label: "API reference", to: "/docs/api-reference" },
      { label: "SMTP relay", to: "/docs/smtp" },
      { label: "Webhooks", to: "/docs/webhooks" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "Contact", to: "/contact" },
      { label: "Terms", to: "/terms" },
      { label: "Privacy", to: "/privacy" },
    ],
  },
];

const Footer = ({
  MARKETING_SOCIAL,
  statusClass,
  statusLabel,
  apiHealthy,
  forceDark = false,
}: {
  MARKETING_SOCIAL: { github: string; x: string };
  MARKETING_NAV?: readonly { to: string; label: string }[];
  statusClass: string;
  statusLabel: string;
  apiHealthy: boolean;
  forceDark?: boolean;
}) => {
  const { resolvedTheme } = useTheme();
  const isDark = forceDark || resolvedTheme === "dark";
  const GithubIcon = isDark ? GitHubLight : GitHubDark;
  const XIcon = isDark ? XLight : XDark;
  const socials = [
    { href: MARKETING_SOCIAL.github, label: "GitHub", Icon: GithubIcon },
    { href: MARKETING_SOCIAL.x, label: "X (Twitter)", Icon: XIcon },
  ];

  return (
    <footer className="relative isolate overflow-hidden">
      {/* Faint echo of the horizon glow from the final CTA. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-[radial-gradient(ellipse_60%_55%_at_50%_100%,hsl(var(--primary)/0.10),transparent_70%)]"
      />

      <div className="grid gap-14 px-6 pb-14 pt-20 md:grid-cols-12 md:px-12 md:pt-28">
        {/* Statement */}
        <div className="md:col-span-6">
          <p className="font-code text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Mailvoidr / transactional email
          </p>
          <h2 className="mt-6 text-[clamp(2.4rem,5vw,4.25rem)] font-medium leading-[0.98] tracking-[-0.045em] text-foreground">
            Every email,
            <br />
            <span className="font-editorial text-[1.12em] font-normal italic tracking-[-0.02em] text-primary">
              accounted for.
            </span>
          </h2>
          <p className="mt-6 max-w-[38ch] text-[15px] leading-relaxed text-muted-foreground">
            Send from a REST API or SMTP relay, test in a sandbox inbox, and trace every delivery from request to
            inbox.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              to="/register"
              className="group inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-[14px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Start sending free
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
            <a
              href={`mailto:${LEGAL_CONTACT.support}`}
              className="group inline-flex items-center gap-1.5 font-code text-[13px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {LEGAL_CONTACT.support}
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
        </div>

        {/* Link columns */}
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 md:col-span-6 md:pt-2">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="font-editorial text-[19px] italic text-foreground/60">{col.title}</h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 text-[15px] text-foreground/80 transition-[background-size,color] duration-300 hover:bg-[length:100%_1px] hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      {/* Meta bar */}
      <div className="mx-6 flex flex-col gap-5 border-t border-border/70 py-6 md:mx-12 md:flex-row md:items-center md:justify-between">
        <span className="font-code text-[11.5px] text-muted-foreground">
          © {new Date().getFullYear()} Mailvoidr, Inc. All rights reserved.
        </span>
        <div className="flex items-center gap-5">
          <Link
            to="/status"
            className="inline-flex items-center gap-2 rounded-full border border-border/70 px-3 py-1 font-code text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            <span className="relative flex h-1.5 w-1.5">
              {apiHealthy ? <span className="absolute inset-0 animate-ping rounded-full bg-primary/60" /> : null}
              <span className={`relative h-1.5 w-1.5 rounded-full ${statusClass}`} />
            </span>
            {statusLabel}
          </Link>
          <div className="flex items-center gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border/70 transition-colors hover:border-foreground/30 hover:bg-accent"
              >
                <Icon className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Oversized wordmark, cropped by the bottom edge like a horizon. */}
      <div aria-hidden className="pointer-events-none -mt-2 select-none overflow-hidden px-4 pb-2">
        <div className="whitespace-nowrap text-center text-[clamp(4.5rem,19vw,20rem)] leading-[0.82]">
          <span className="bg-gradient-to-b from-foreground/[0.16] via-foreground/[0.06] to-foreground/0 bg-clip-text font-semibold tracking-[-0.07em] text-transparent">
            Mail
          </span>
          <span className="bg-gradient-to-b from-primary/40 via-primary/15 to-primary/0 bg-clip-text pr-[0.06em] font-editorial italic tracking-[-0.02em] text-transparent">
            voidr
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
