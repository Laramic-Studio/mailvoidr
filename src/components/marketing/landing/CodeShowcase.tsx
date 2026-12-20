import { ArrowRight } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { marketingButtonClass } from "@/components/marketing/MarketingButton";
import { cn } from "@/lib/utils";
import { DevFacts } from "./code/DevFacts";
import { Keyboard } from "./code/Keyboard";
import { useOnScreen } from "./code/useOnScreen";
import { useStackPlayer } from "./code/useStackPlayer";
import { Reveal } from "./RevealText";
import { SectionHeading } from "./SectionHeading";

/** The developers' part of the homepage. */
export function CodeShowcase() {
  const board = useRef<HTMLDivElement>(null);
  const { seen, visible } = useOnScreen(board);
  const { active, typed, press } = useStackPlayer(seen, visible);

  return (
    <section data-testid="landing-code" className="overflow-x-clip px-5 py-20 md:px-10 md:py-28">
      <SectionHeading title="For developers: any language, one call." centered>
        If your code can make an HTTP request, it can send email. Press a key to see the line for your language.
      </SectionHeading>
      <Reveal delay={0.15} y={10} className="mt-7 flex justify-center">
        <Link to="/docs" className={marketingButtonClass("secondary")}>
          Read the docs <ArrowRight className="h-4 w-4" />
        </Link>
      </Reveal>
      <div ref={board} className="mt-14 [perspective:1600px] md:mt-16">
        <div className={cn("mx-auto w-full max-w-[960px]", seen ? "kb-drop" : "opacity-0")}>
          <Keyboard active={active} typed={typed} onPress={press} />
        </div>
      </div>
      <DevFacts />
    </section>
  );
}
