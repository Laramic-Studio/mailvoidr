import { ArrowRight, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { marketingButtonClass } from "@/components/marketing/MarketingButton";
import { AgentChat } from "./agent/AgentChat";
import { Reveal } from "./RevealText";
import { SectionHeading } from "./SectionHeading";

const LIMITS = ["It can't delete anything", "Newsletters stay drafts until you send them", "Real emails wait for your OK"];

/** Asking about your email in plain words, from an assistant people already use. */
export function AgentShowcase() {
  return (
    <section data-testid="landing-agents" className="px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
        <div>
          <SectionHeading title="Just ask how your email went.">
            Connect Claude, ChatGPT or Cursor to your workspace. It can look up an email, test one, or draft your next newsletter.
          </SectionHeading>
          <Reveal delay={0.15} y={14}>
            <ul className="mt-8 space-y-3">
              {LIMITS.map((limit) => (
                <li key={limit} className="flex items-center gap-3 text-[14.5px]">
                  <Lock className="h-4 w-4 text-primary" /> {limit}
                </li>
              ))}
            </ul>
            <Link to="/docs/ai-agents" className={marketingButtonClass("secondary", "md", "mt-8")}>
              Connect your assistant <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <AgentChat />
        </Reveal>
      </div>
    </section>
  );
}
