import { Link } from "react-router-dom";
import { Reveal, RevealText, SectionLabel } from "@/components/marketing/landing/RevealText";
import { ABOUT_TODAY } from "@/content/marketing/about";

function PaidTag() {
  return <span className="shrink-0 rounded border border-white/15 px-1 font-code text-[9.5px] uppercase tracking-wider text-white/50">Paid</span>;
}

/** What you can use right now, grouped by the job it does. */
export function AboutToday() {
  return (
    <section data-testid="about-shipped" className="relative px-5 py-20 text-white md:px-10 md:py-28">
      <div className="mx-auto max-w-[1400px]">
        <SectionLabel>{ABOUT_TODAY.eyebrow}</SectionLabel>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <RevealText
            as="h2"
            className="font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]"
            text={ABOUT_TODAY.title}
          />
          <p className="max-w-md text-[15px] leading-relaxed text-white/55 lg:justify-self-end">{ABOUT_TODAY.body}</p>
        </div>

        <Reveal className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {ABOUT_TODAY.groups.map((group) => (
            <div key={group.title}>
              <h3 className="border-b border-white/15 pb-4 font-sora text-[22px] font-medium tracking-[-0.03em]">{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item.name} className="flex items-center justify-between gap-3 border-b border-[#262626] py-3.5 text-[14.5px] text-white/75">
                    {item.name}
                    {item.paid ? <PaidTag /> : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Reveal>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-[13.5px] text-white/50">
          <p className="flex items-center gap-2">
            <PaidTag /> not on the Free plan
          </p>
          <Link to="/features" className="text-white/80 underline underline-offset-4 transition-colors hover:text-primary">
            See every feature
          </Link>
        </div>
      </div>
    </section>
  );
}
