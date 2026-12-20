import { Reveal, RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";
import { ABOUT_FOCUS } from "@/content/marketing/about";

export function AboutFocus() {
  return (
    <section data-testid="about-focus" className="relative px-5 py-20 text-white md:px-10 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel>{ABOUT_FOCUS.eyebrow}</SectionLabel>
        <RevealText
          as="h2"
          className="mt-4 font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]"
          text={ABOUT_FOCUS.title}
        />
        <div className="mt-12 grid gap-3 md:grid-cols-3">
          {ABOUT_FOCUS.items.map((item, i) => (
            <Reveal key={item.title} delay={i * 0.06} className="h-full">
              <div className="h-full rounded-xl border border-[#2b2b2b] bg-[#161616] p-6 transition-colors duration-300 hover:border-white/20 md:p-7">
                <p className="font-code text-[11.5px] text-primary">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-6 text-[18px] font-medium tracking-[-0.01em]">{item.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-white/50">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
