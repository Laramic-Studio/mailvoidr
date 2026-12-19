import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal, RevealText, SectionLabel } from "./RevealText";

// One illustrative email for the product mock.
const MAIL = {
  from: "Acme Team",
  subject: "You've been invited to Acme",
  time: "09:44",
  spam: 1.2,
  html: 96,
  heading: "Riya invited you to Acme",
  body: "Join the Acme workspace to share domains, templates and API keys with your team.",
  cta: "Accept invite",
};

/**
 * A note beside the email, with a thin leader line running to the part it describes.
 * `top` is where the line meets the email, in px from the email's top edge.
 */
function Note({ side, top, label, children }: { side: "left" | "right"; top: number; label: string; children: ReactNode }) {
  return (
    <div className={cn("absolute inset-x-0 flex items-center gap-3", side === "right" && "flex-row-reverse")} style={{ top }}>
      <div className={cn("w-[150px] shrink-0 -translate-y-[7px]", side === "left" ? "text-right" : "text-left")}>
        <p className="font-code text-[9.5px] uppercase tracking-[0.1em] text-white/40">{label}</p>
        <div className="mt-1 text-[14px] leading-snug text-white/85">{children}</div>
      </div>
      <span aria-hidden className="h-px flex-1 bg-white/20" />
      <span aria-hidden className="h-[7px] w-[7px] shrink-0 rounded-full bg-primary shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]" />
    </div>
  );
}

/** The caught email, drawn as a template in the app's own dark tones, with a stamp pressed on it. */
function Paper() {
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-lg border border-[#2b2b2b] bg-[#161616] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)]">
        {/* message header, as a mail client shows it */}
        <div className="border-b border-[#262626] bg-[#1a1a1a] px-6 py-3.5 text-[11.5px] leading-[1.6] text-white/45">
          <p className="truncate">
            <span className="text-white/30">From</span> {MAIL.from} &lt;hello@acme.dev&gt;
          </p>
          <p className="truncate">
            <span className="text-white/30">To</span> qa@staging.acme.dev
          </p>
          <p className="truncate font-medium text-white/85">{MAIL.subject}</p>
        </div>
        <div className="px-6 py-6">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-white/90 text-[11px] font-semibold text-black">A</span>
            <span className="text-[13px] font-semibold tracking-tight text-white/90">Acme</span>
          </div>
          <p className="mt-5 font-sora text-[19px] font-medium tracking-tight text-white">{MAIL.heading}</p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-white/50">{MAIL.body}</p>
          <span className="mt-5 inline-flex h-9 items-center rounded-md bg-white/90 px-4 text-[13px] font-medium text-black">{MAIL.cta}</span>
          <p className="mt-6 border-t border-[#262626] pt-3 text-[10.5px] text-white/30">Acme Inc. · You're receiving this because you have an Acme account.</p>
        </div>
      </div>

      {/* the stamp: caught, never sent */}
      <div
        aria-hidden
        className="sandbox-stamp absolute -right-5 -top-6 grid h-[88px] w-[88px] place-items-center rounded-full border-[1.5px] border-dashed border-primary/70 bg-black/80 text-center font-code text-[9px] uppercase leading-[1.5] tracking-[0.14em] text-primary backdrop-blur-sm"
      >
        <span>
          Caught
          <br />
          <span className="text-white/60">{MAIL.time}</span>
          <br />
          sandbox
        </span>
      </div>
    </div>
  );
}

export function SandboxShowcase() {
  return (
    <section data-testid="landing-sandbox" className="relative overflow-x-clip py-28 text-white md:py-40">
      <div className="relative mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel>Sandbox</SectionLabel>
          <RevealText
            className="mt-4 font-sora text-[clamp(2.1rem,3.8vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.045em]"
            text="Break it in private."
          />
          <Reveal delay={0.15}>
            <p className="mx-auto mt-5 max-w-lg text-[16px] leading-relaxed text-white/55">
              Send with a test key and the mail is caught here, before it reaches anyone. Every message gets a spam score and an HTML
              check.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-14 md:mt-16">
          <div className="relative py-10">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,#000_25%,transparent_70%)]"
            />

            {/* email with its notes */}
            <div className="relative mx-auto grid max-w-[1080px] items-start lg:grid-cols-[minmax(0,1fr)_440px_minmax(0,1fr)]">
              <div className="relative hidden h-full lg:block">
                <Note side="left" top={80} label="Spam score">
                  <span className="font-sora text-[20px] font-medium tabular-nums text-primary">{MAIL.spam.toFixed(1)}</span>
                  <span className="text-white/40"> / 10 · low</span>
                </Note>
                <Note side="left" top={210} label="HTML support">
                  <span className="font-sora text-[20px] font-medium tabular-nums text-white">{MAIL.html}%</span>
                  <span className="text-white/40"> of clients</span>
                </Note>
              </div>

              <div className="sandbox-catch relative">
                <Paper />
              </div>

              <div className="relative hidden h-full lg:block">
                <Note side="right" top={34} label="Sent with">
                  mailvoidr_test_… key
                </Note>
                <Note side="right" top={268} label="Delivered to">
                  Nobody. <span className="text-white/45">It stays here.</span>
                </Note>
              </div>
            </div>

            {/* the same notes, as a list, on narrow screens */}
            <dl className="relative mt-8 grid grid-cols-2 gap-x-6 gap-y-4 lg:hidden">
              {[
                ["Spam score", `${MAIL.spam.toFixed(1)} / 10 · low`],
                ["HTML support", `${MAIL.html}% of clients`],
                ["Sent with", "mailvoidr_test_… key"],
                ["Delivered to", "Nobody"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-code text-[9.5px] uppercase tracking-[0.1em] text-white/40">{k}</dt>
                  <dd className="mt-1 text-[14px] text-white/85">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
