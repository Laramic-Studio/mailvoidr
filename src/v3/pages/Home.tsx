import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { CodeDesk } from "../components/CodeDesk";
import { ConnectBox } from "../components/ConnectBox";
import { FinalCall } from "../components/FinalCall";
import { PromptWall } from "../components/PromptWall";
import { SessionStory } from "../components/SessionStory";
import { TiltStamp } from "../components/StampSheet";
import { Switchyard } from "../components/Switchyard";
import { TrackingLabel } from "../components/TrackingLabel";
import { Btn, Rise } from "../components/ui";
import { v3 } from "../content";

const MailRiver = lazy(() => import("../scene/MailRiver"));

const PILE: [string, number][] = [
  ["sandbox", -4],
  ["send", 3],
  ["domain", -2],
  ["webhook", 5],
  ["inbox", -5],
  ["newsletters", 2],
  ["smtp", 4],
  ["logs", -3],
];

function Hero() {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-night">
      <Suspense fallback={null}>
        <MailRiver className="absolute inset-0" />
      </Suspense>
      <div className="wrap pointer-events-none relative flex flex-1 flex-col justify-end pb-10 pt-[44svh] md:justify-center md:pb-16 md:pt-28">
        <h1 className="d1 max-w-[9.5ch]">Tell your agent to add email</h1>
        <p className="lede mt-6 max-w-[39ch] text-ash">
          Connect Mailvoidr once. Your coding agent writes the emails, tests them in a sandbox, and sends from your domain when you say go.
        </p>
        <ConnectBox className="pointer-events-auto mt-8" />
        <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Btn to="/register">Start free</Btn>
          <span className="text-[15px] text-ash">3,000 emails a month, no card</span>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section className="overflow-hidden bg-pine py-24 text-fog md:py-40">
      <div className="wrap">
        <Rise className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <h2 className="d2 max-w-[14ch]">The whole post office, not just the send button</h2>
          <div>
            <p className="lede max-w-[42ch] text-[#b5cdc0]">Testing, domains, logs and newsletters sit in the same workspace, so your agent never has to wire a second service in.</p>
            <Link to={v3("/features")} className="link mt-5 inline-block text-[16px] font-medium text-mint">
              See the full set
            </Link>
          </div>
        </Rise>
      </div>
      <div className="mx-auto mt-16 grid max-w-[1680px] grid-cols-2 gap-x-4 gap-y-8 px-5 sm:grid-cols-4 md:mt-20 md:gap-x-8 md:gap-y-12 md:px-10">
        {PILE.map(([id, r], i) => (
          <Rise key={id} delay={(i % 4) * 60}>
            <TiltStamp id={id} rotate={r} />
          </Rise>
        ))}
      </div>
    </section>
  );
}

function Code() {
  return (
    <section className="bg-night py-24 md:py-40">
      <div className="wrap grid items-center gap-x-20 gap-y-12 lg:grid-cols-[1fr_1.25fr]">
        <Rise>
          <h2 className="d2 max-w-[10ch]">Or write it yourself</h2>
          <p className="lede mt-6 max-w-[38ch] text-ash">It's one POST request. No SDK to install, nothing to learn twice. Old apps can use SMTP and land in the same logs.</p>
          <dl className="mt-10 space-y-3 text-[15px]">
            {[
              ["REST", "POST /api/v1/mail/send"],
              ["SMTP", "port 2525"],
              ["Sandbox SMTP", "port 587"],
            ].map(([k, val]) => (
              <div key={k} className="flex gap-6">
                <dt className="w-32 shrink-0 text-ash">{k}</dt>
                <dd>
                  <code className="text-[13px]">{val}</code>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex gap-3">
            <Btn to="/docs/quickstart" tone="fog">
              Read the quickstart
            </Btn>
          </div>
        </Rise>
        <Rise delay={80} className="min-w-0">
          <CodeDesk />
        </Rise>
      </div>
    </section>
  );
}

function Trace() {
  return (
    <section className="bg-night pb-24 md:pb-40">
      <div className="wrap">
        <Rise className="mb-12 md:mb-16">
          <h2 className="d2 max-w-[16ch]">"Did they get it?" has an answer</h2>
          <p className="lede mt-6 max-w-[46ch] text-ash">Every message keeps its own history. Ask your agent, open the log, or have each event sent to your app.</p>
        </Rise>
        <Rise>
          <TrackingLabel />
        </Rise>
      </div>
    </section>
  );
}

function Price() {
  return (
    <section className="on-paper bg-paper py-24 text-ink md:py-32">
      <div className="wrap grid items-end gap-12 lg:grid-cols-[1.4fr_1fr]">
        <Rise>
          <p className="text-[clamp(5rem,17vw,16.5rem)] font-[640] leading-[0.78] tracking-[-0.07em] tabular-nums">3,000</p>
          <h2 className="d3 mt-8 max-w-[24ch]">emails a month, free for as long as you stay small</h2>
        </Rise>
        <Rise delay={80}>
          <dl className="text-[18px]">
            {[
              ["10,000 a month", "$10"],
              ["50,000 a month", "$20"],
              ["250,000 a month", "$89"],
            ].map(([k, val]) => (
              <div key={k} className="flex items-baseline justify-between border-b-[1.5px] border-ink/15 py-4">
                <dt>{k}</dt>
                <dd className="text-[26px] font-semibold tracking-[-0.03em] tabular-nums">{val}</dd>
              </div>
            ))}
          </dl>
          <Btn to={v3("/pricing")} tone="ink" className="mt-8">
            Weigh your volume
          </Btn>
        </Rise>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <SessionStory />
      <PromptWall />
      <Switchyard />
      <Features />
      <Code />
      <Trace />
      <Price />
      <FinalCall />
    </>
  );
}
