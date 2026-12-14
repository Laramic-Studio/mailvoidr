import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { prefersReducedMotion } from "@/components/marketing/landing/useSmoothScroll";
import { ABOUT_FOUNDER } from "@/content/marketing/about";

gsap.registerPlugin(ScrollTrigger);

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

function Avatar({ size }: { size: number }) {
  const { photo, name } = ABOUT_FOUNDER;
  return photo ? (
    <img src={photo} alt={name} width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-full border border-primary/40 bg-[hsl(151_75%_22%)] font-sora font-medium tracking-[-0.02em] text-white"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  );
}

/**
 * The founder's note. Words light up as you scroll through it, like reading along;
 * the signature lands at the end.
 */
export function FounderLetter() {
  const { name, role, city, letter } = ABOUT_FOUNDER;
  const textRef = useRef<HTMLDivElement>(null);
  const signRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll("[data-w]"),
        { opacity: 0.18 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 75%", end: "bottom 55%", scrub: 0.4 },
        },
      );
      gsap.fromTo(
        signRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: signRef.current, start: "top 88%", once: true } },
      );
    }, el.parentElement ?? el);
    return () => ctx.revert();
  }, []);

  return (
    <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-20">
      {/* Who is writing. Sticks beside the letter on wide screens. */}
      <div>
        <div className="flex items-center gap-4 lg:sticky lg:top-32 lg:flex-col lg:items-start">
          <Avatar size={64} />
          <div>
            <p className="text-[15px] font-medium text-white">{name}</p>
            <p className="mt-0.5 font-code text-[11.5px] text-white/45">
              {role} · {city}
            </p>
          </div>
        </div>
      </div>

      <div>
        <div ref={textRef} className="max-w-[34ch] space-y-7 font-sora text-[clamp(1.35rem,2.3vw,2rem)] font-normal leading-[1.38] tracking-[-0.025em] text-white">
          {letter.map((para, i) => (
            <p key={i}>
              <span className="sr-only">{para}</span>
              <span aria-hidden>
                {para.split(" ").map((w, j) => (
                  <span key={j} data-w>
                    {w}{" "}
                  </span>
                ))}
              </span>
            </p>
          ))}
        </div>

        <div ref={signRef} className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-[#262626] pt-8">
          <div className="flex items-center gap-3">
            <Avatar size={36} />
            <div>
              <p className="text-[14px] text-white">{name}</p>
              <p className="font-code text-[11px] text-white/40">
                {role}, MailVoidr
              </p>
            </div>
          </div>
          <Link to="/contact" className="ml-auto font-code text-[12px] text-primary underline-offset-4 hover:underline">
            Write to me →
          </Link>
        </div>
      </div>
    </div>
  );
}
