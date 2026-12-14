import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Mail } from "lucide-react";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { Eyebrow } from "@/components/marketing/landing/PageHero";
import { RevealText } from "@/components/marketing/landing/RevealText";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { cn } from "@/lib/utils";
import type { LegalDocumentContent } from "@/content/marketing/legal";

interface LegalDocumentProps {
  document: LegalDocumentContent;
}

/** "3. Accounts & security" → ["03", "Accounts & security"] */
function splitTitle(title: string): [string | null, string] {
  const m = title.match(/^(\d+)\.\s*(.*)$/);
  return m ? [m[1].padStart(2, "0"), m[2]] : [null, title];
}

export function LegalDocument({ document }: LegalDocumentProps) {
  const [active, setActive] = useState(document.sections[0]?.id);
  const progressRef = useRef<HTMLDivElement>(null);
  const articleRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);

  // Section that owns the upper part of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive((e.target as HTMLElement).id);
        });
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    sectionRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [document]);

  // Reading progress through the document body.
  useEffect(() => {
    let raf = 0;
    function update() {
      raf = 0;
      const el = articleRef.current;
      const bar = progressRef.current;
      if (!el || !bar) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      bar.style.transform = `scaleX(${p})`;
    }
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  function jump(id: string) {
    window.document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  }

  const activeIndex = Math.max(0, document.sections.findIndex((s) => s.id === active));

  return (
    <MarketingLayout immersive>
      {/* Reading progress */}
      <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[2px]">
        <div ref={progressRef} className="h-full origin-left bg-gradient-to-r from-primary to-[#b8ffdc] shadow-[0_0_12px_hsl(var(--primary))]" style={{ transform: "scaleX(0)" }} />
      </div>

      <section data-testid="legal-hero" className="relative overflow-x-clip px-5 pb-16 pt-36 text-white md:px-10 md:pt-44">
        <div aria-hidden className="pointer-events-none absolute -top-32 left-[10%] h-[460px] w-[760px] rounded-full bg-primary/[0.07] blur-[140px]" />
        <div className="relative mx-auto max-w-[1200px]">
          <Eyebrow>{document.eyebrow}</Eyebrow>
          <RevealText
            as="h1"
            onMount
            delay={0.1}
            className="mt-7 font-sora text-[clamp(2.6rem,6vw,5.25rem)] font-medium leading-[0.98] tracking-[-0.05em]"
            text={document.title}
          />
          <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-white/55 md:text-[17px]">{document.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3 font-code text-[11.5px] text-white/45">
            <span className="rounded-full bg-white/[0.04] px-3 py-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
              Last updated {document.lastUpdated}
            </span>
            <span className="rounded-full bg-white/[0.04] px-3 py-1.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
              {document.sections.length} sections
            </span>
          </div>
        </div>
      </section>

      <div className="relative px-5 pb-28 text-white md:px-10">
        <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[260px_1fr] lg:gap-20">
          {/* Table of contents */}
          <nav aria-label="Table of contents" className="lg:block">
            <div className="lg:sticky lg:top-28">
              <div className="font-code text-[10.5px] uppercase tracking-[0.18em] text-white/35">On this page</div>
              <div className="relative mt-5 pl-4">
                <span aria-hidden className="absolute bottom-1 left-0 top-1 w-px bg-white/10" />
                <span
                  aria-hidden
                  className="absolute left-0 w-px bg-primary shadow-[0_0_8px_hsl(var(--primary))] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ top: 4, height: 26, transform: `translateY(${activeIndex * 30}px)` }}
                />
                <ol className="max-h-[60vh] overflow-y-auto pr-2 [scrollbar-width:none] max-lg:max-h-none">
                  {document.sections.map((section) => {
                    const [num, label] = splitTitle(section.title);
                    const on = section.id === active;
                    return (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          onClick={(e) => {
                            e.preventDefault();
                            jump(section.id);
                          }}
                          aria-current={on ? "true" : undefined}
                          className={cn(
                            "flex h-[30px] items-center gap-2.5 truncate text-[13.5px] outline-none transition-colors focus-visible:text-primary",
                            on ? "text-white" : "text-white/40 hover:text-white/75",
                          )}
                        >
                          {num ? <span className={cn("font-code text-[10.5px]", on ? "text-primary" : "text-white/25")}>{num}</span> : null}
                          <span className="truncate">{label}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </nav>

          {/* Body */}
          <article ref={articleRef} className="min-w-0">
            {document.sections.map((section, i) => {
              const [num, label] = splitTitle(section.title);
              return (
                <section
                  key={section.id}
                  id={section.id}
                  ref={(el) => {
                    sectionRefs.current[i] = el;
                  }}
                  className="scroll-mt-28 border-t border-white/[0.07] py-12 first:border-0 first:pt-0"
                >
                  <div className="flex items-baseline gap-4">
                    {num ? <span className="font-code text-[13px] text-primary">{num}</span> : null}
                    <h2 className="font-sora text-[clamp(1.4rem,2.4vw,1.9rem)] font-medium tracking-[-0.03em]">{label}</h2>
                  </div>
                  <div className="mt-5 max-w-[68ch] space-y-4">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="text-[15.5px] leading-[1.75] text-white/60">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  {section.bullets?.length ? (
                    <ul className="mt-5 max-w-[68ch] space-y-2.5">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex gap-3 text-[15px] leading-[1.7] text-white/60">
                          <span className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-primary" />
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              );
            })}

            <div className="mt-6 flex flex-col gap-5 rounded-[22px] bg-white/[0.025] p-7 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Mail className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <div className="font-sora text-[18px] font-medium tracking-[-0.02em]">Questions about this policy?</div>
                  <a href={`mailto:${document.contactEmail}`} className="font-code text-[12.5px] text-primary hover:underline">
                    {document.contactEmail}
                  </a>
                </div>
              </div>
              <Link
                to="/contact"
                className="inline-flex h-10 items-center gap-1.5 self-start rounded-full bg-white/[0.06] px-4 text-[13.5px] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] transition-colors hover:bg-white/[0.1] sm:self-auto"
              >
                Contact page <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </MarketingLayout>
  );
}
