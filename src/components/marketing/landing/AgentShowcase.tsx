import { FlowDiagram } from "./hero/FlowDiagram";
import { SectionHeading } from "./SectionHeading";

/** One email's journey, ending with an assistant you can ask about it. */
export function AgentShowcase() {
  return (
    <section data-testid="landing-agents" className="px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading title="Just ask how your email went.">
          Connect Claude, ChatGPT or Cursor to your workspace. It can look up an email, test one, or draft your next campaign.
        </SectionHeading>
      </div>
      <div className="mt-14 md:mt-16">
        <FlowDiagram />
      </div>
    </section>
  );
}
