import { cn } from "@/lib/utils";
import { FeatureTile } from "./platform/FeatureTile";
import { TILES } from "./platform/tiles";
import { Reveal } from "./RevealText";
import { SectionHeading } from "./SectionHeading";

/** Everything around sending, as a grid of feature cards. */
export function FeatureRail() {
  return (
    <section data-testid="landing-rail" className="px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading title="Everything you need around the send.">Use one part or all of it. It is the same workspace.</SectionHeading>
        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {TILES.map((tile, i) => (
            <Reveal key={tile.title} delay={(i % 3) * 0.06} className={cn("flex", tile.wide && "md:col-span-2")}>
              <FeatureTile tile={tile} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
