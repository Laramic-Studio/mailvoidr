import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSmoothScroll } from "@/components/marketing/landing/useSmoothScroll";
import { FOOTER, NAV, v3 } from "../content";
import { Btn, Mark } from "./ui";

function Wordmark({ className }: { className?: string }) {
  return (
    <Link to={v3("/")} aria-label="Mailvoidr home" className={cn("inline-flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.02em]", className)}>
      <Mark className="h-6 w-6 text-mint" />
      Mailvoidr
    </Link>
  );
}

function Nav() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const links = [...NAV.map((n) => ({ ...n, to: v3(n.to) })), { to: "/docs", label: "Docs" }];

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 text-fog transition-colors duration-300", solid || open ? "bg-night" : "bg-transparent")}>
      <div className="wrap flex h-16 items-center gap-10">
        <Wordmark />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => cn("rounded-lg px-3 py-2 text-[15px] transition-colors hover:text-fog", isActive ? "text-fog" : "text-ash")}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <Link to="/login" className="hidden px-3 py-2 text-[15px] text-ash transition-colors hover:text-fog sm:block">
            Log in
          </Link>
          <Btn to="/register" small>
            Start free
          </Btn>
          <button
            type="button"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
            className="-mr-2 grid h-11 w-11 place-items-center md:hidden"
          >
            {open ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
          </button>
        </div>
      </div>
      {open ? (
        <nav aria-label="Mobile" className="wrap flex h-[calc(100dvh-64px)] flex-col gap-1 bg-night pt-6 md:hidden">
          {[...links, { to: "/login", label: "Log in" }].map((l) => (
            <Link key={l.to} to={l.to} className="py-2 text-[36px] font-[540] tracking-[-0.03em]">
              {l.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}

function Footer() {
  return (
    <footer className="overflow-hidden bg-night pt-24 text-fog">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
        <div className="col-span-2 md:col-span-1">
          <Wordmark />
          <p className="mt-4 max-w-[26ch] text-[15px] text-ash">Email for apps, and for the agents that build them. Made in Lagos.</p>
        </div>
        {FOOTER.map((g) => (
          <div key={g.title}>
            <h2 className="text-[14px] text-dim">{g.title}</h2>
            <ul className="mt-4 space-y-3">
              {g.links.map((l) => (
                <li key={l.label}>
                  {l.ext ? (
                    <a href={l.to} target="_blank" rel="noreferrer" className="text-[15px] transition-colors hover:text-mint">
                      {l.label}
                    </a>
                  ) : (
                    <Link to={l.to} className="text-[15px] transition-colors hover:text-mint">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-20 select-none text-center text-[19.5vw] font-[640] leading-[0.74] tracking-[-0.065em] text-mint" style={{ marginBottom: "-1.2vw" }}>
        mailvoidr
      </div>
    </footer>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  useSmoothScroll(true);
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return (
    <div className="v3">
      <a href="#main" className="btn btn-mint btn-sm fixed left-4 top-3 z-[60] -translate-y-20 focus:translate-y-0">
        Skip to content
      </a>
      <Nav />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
