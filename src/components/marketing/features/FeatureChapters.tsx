import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { FEATURES_CHAPTERS, FEATURES_LIST } from "@/content/marketing/features";
import { RevealText } from "@/components/marketing/landing/RevealText";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { CHAPTER_VISUALS } from "./ChapterVisuals";
import { FEATURE_ICONS } from "./featureIcons";

gsap.registerPlugin(ScrollTrigger);

const BY_TITLE = Object.fromEntries(FEATURES_LIST.map((f) => [f.title, f]));

/** Renders inline `code` spans from the content strings. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="rounded bg-white/[0.06] px-1 py-0.5 font-code text-[0.88em] text-white/75">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function FeatureChapters() {
  const sectionRef = useRef<HTMLElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const visualRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());

  // Which chapter owns the middle of the viewport.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const i = Number((entry.target as HTMLElement).dataset.index);
          setActive(i);
          setSeen((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    chapterRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  // Index progress line + each visual tilting up into place.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top center",
        end: "bottom center",
        onUpdate: (self) => {
          if (progressRef.current) progressRef.current.style.transform = `scaleY(${self.progress})`;
        },
      });
      visualRefs.current.forEach((el) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { rotateX: 18, rotateY: -8, y: 90, scale: 0.92, opacity: 0.25 },
          {
            rotateX: 0,
            rotateY: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 100%", end: "top 40%", scrub: 0.8 },
          },
        );
      });
    }, section);
    return () => ctx.revert();
  }, []);

  function jump(i: number) {
    chapterRefs.current[i]?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "center" });
  }

  return (
    <section ref={sectionRef} data-testid="features-chapters" className="relative overflow-x-clip pb-20 pt-10 text-white md:pb-32">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 md:px-10 lg:grid-cols-[260px_1fr] lg:gap-20">
        {/* Sticky index */}
        <nav aria-label="Feature chapters" className="hidden lg:block">
          <div className="sticky top-32">
            <div className="font-code text-[10.5px] uppercase tracking-[0.18em] text-white/35">Inside the workspace</div>
            <div className="relative mt-6 pl-5">
              <span aria-hidden className="absolute bottom-1 left-0 top-1 w-px bg-white/10">
                <span ref={progressRef} className="absolute inset-0 origin-top bg-primary" style={{ transform: "scaleY(0)" }} />
              </span>
              <ol className="space-y-1">
                {FEATURES_CHAPTERS.map((c, i) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => jump(i)}
                      className={cn(
                        "group flex w-full items-baseline gap-3 rounded-md py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary/50",
                        active === i ? "text-white" : "text-white/35 hover:text-white/70",
                      )}
                    >
                      <span className={cn("font-code text-[11px] transition-colors", active === i ? "text-primary" : "text-white/25")}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="font-sora text-[17px] font-medium tracking-[-0.02em]">{c.kicker}</span>
                      <span
                        aria-hidden
                        className={cn(
                          "ml-auto h-1.5 w-1.5 rounded-full bg-primary transition-all duration-500",
                          active === i ? "scale-100 opacity-100 shadow-[0_0_10px_hsl(var(--primary))]" : "scale-0 opacity-0",
                        )}
                      />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-10 font-code text-[11px] leading-relaxed text-white/30">
              {FEATURES_LIST.length} modules, shared domains,
              <br /> keys, logs and billing.
            </div>
          </div>
        </nav>

        {/* Chapters */}
        <div className="space-y-28 md:space-y-40">
          {FEATURES_CHAPTERS.map((c, i) => {
            const Visual = CHAPTER_VISUALS[c.id];
            return (
              <article
                key={c.id}
                id={`chapter-${c.id}`}
                data-index={i}
                ref={(el) => {
                  chapterRefs.current[i] = el;
                }}
                className="scroll-mt-32"
              >
                <div className="flex items-center gap-3 font-code text-[11px] uppercase tracking-[0.18em]">
                  <span className="text-primary">{String(i + 1).padStart(2, "0")}</span>
                  <span className="h-px w-10 bg-white/20" />
                  <span className="text-white/45">{c.kicker}</span>
                </div>
                <div className="mt-5 grid gap-6 xl:grid-cols-[1fr_0.8fr] xl:items-end">
                  <RevealText
                    as="h2"
                    className="max-w-[16ch] font-sora text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.045em]"
                    text={c.title}
                  />
                  <p className="max-w-md text-[15.5px] leading-relaxed text-white/55">{c.body}</p>
                </div>

                <div className="mt-10 [perspective:1600px]">
                  <div
                    ref={(el) => {
                      visualRefs.current[i] = el;
                    }}
                    className="origin-[50%_0%] will-change-transform"
                  >
                    <Visual on={seen.has(i)} />
                  </div>
                </div>

                <ul className="mt-8 grid gap-px overflow-hidden rounded-2xl bg-white/[0.06] sm:grid-cols-2">
                  {c.features.map((title) => {
                    const f = BY_TITLE[title];
                    if (!f) return null;
                    const Icon = FEATURE_ICONS[f.icon];
                    return (
                      <li key={title} data-testid={`feature-${f.title.toLowerCase().replace(/\s+/g, "-")}`} className="bg-black sm:[&:last-child:nth-child(odd)]:col-span-2">
                        <Link
                          to={f.docHref}
                          className="group relative flex h-full gap-4 p-5 outline-none transition-colors hover:bg-white/[0.025] focus-visible:bg-white/[0.04]"
                        >
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="flex items-center gap-1.5 text-[15px] font-medium text-white">
                              {f.title}
                              <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 text-primary opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                            </span>
                            <span className="mt-1 block text-[13.5px] leading-relaxed text-white/50">
                              <Rich text={f.desc} />
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
