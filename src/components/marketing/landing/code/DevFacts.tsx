import { TRAY } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import { CardUnderlay } from "../CardUnderlay";
import { Reveal } from "../RevealText";
import { DEV_FACTS } from "./dev-facts";

/** The three ways to send from code, under the keyboard. */
export function DevFacts() {
  return (
    <div className="mx-auto mt-16 grid max-w-[1180px] grid-cols-[minmax(0,1fr)] gap-4 md:mt-20 md:grid-cols-3 lg:gap-5">
      {DEV_FACTS.map(({ title, body, icon }, i) => (
        <Reveal key={title} delay={i * 0.06} className="flex">
          <article className={cn(TRAY, "relative w-full overflow-hidden p-6 sm:p-7")}>
            <CardUnderlay icon={icon} />
            <h3 className="relative text-[17px] font-medium tracking-tight">{title}</h3>
            <p className="relative mt-2 max-w-[30ch] text-[14.5px] leading-relaxed text-muted-foreground">{body}</p>
          </article>
        </Reveal>
      ))}
    </div>
  );
}
