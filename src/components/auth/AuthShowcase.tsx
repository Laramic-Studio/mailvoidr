import { FREE_SENDS_PER_MONTH } from "@/content/marketing/home";

/** Right-hand panel on auth screens: what Mailvoidr does and a few plain facts. Solid colours only. */
export function AuthShowcase() {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden p-12 xl:p-16">
      {/* fine dot field + one soft ambient light */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.08] blur-[110px]" />

      <div className="relative flex flex-1 items-center">
        <div className="jr-in max-w-[34rem]">
          <span className="block font-code text-[12px] uppercase tracking-[0.14em] text-primary">Mailvoidr</span>
          <p className="mt-4 text-[clamp(1.6rem,2.3vw,2.1rem)] font-medium leading-[1.25] tracking-[-0.03em] text-white">
            Test every email in a sandbox, then send the real thing over REST or SMTP — from one workspace.
          </p>
          <p className="mt-6 max-w-[28rem] text-[14.5px] leading-relaxed text-white/45">
            Catch broken templates before your users do, verify your domain, and see delivery and bounces for every send.
          </p>
        </div>
      </div>

      <dl className="relative grid grid-cols-3 gap-6 border-t border-white/[0.07] pt-6">
        {[
          [FREE_SENDS_PER_MONTH, "free sends / month"],
          ["REST + SMTP", "two ways to send"],
          ["Sandbox", "included free"],
        ].map(([v, l]) => (
          <div key={l}>
            <dt className="sr-only">{l}</dt>
            <dd className="text-[18px] font-medium tracking-[-0.02em] text-white">{v}</dd>
            <dd className="mt-1 font-code text-[10.5px] uppercase tracking-[0.12em] text-white/35">{l}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
