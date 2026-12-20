import { useRef } from "react";
import { TRAY } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import { CaseDetail } from "./failures/CaseDetail";
import { CASES } from "./failures/cases";
import { LogList } from "./failures/LogList";
import { useCaseCycle } from "./failures/useCaseCycle";
import { Reveal } from "./RevealText";
import { SectionHeading } from "./SectionHeading";

const STEP_COUNTS = CASES.map((c) => c.steps.length);

/** What MailVoidr does when an email can't get through, shown inside the email log. */
export function FailureCases() {
  const ref = useRef<HTMLDivElement>(null);
  const { index, pick, seen } = useCaseCycle(ref, STEP_COUNTS);

  return (
    <section data-testid="landing-failures" className="px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading title="When an email can't get through, you'll see why.">
          Every email has a log. Here is what it shows when something goes wrong, and what we did about it.
        </SectionHeading>
        <Reveal className="mt-12">
          <div ref={ref} className={cn(TRAY, "grid grid-cols-[minmax(0,1fr)] overflow-hidden lg:h-[480px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
            <div className="flex flex-col border-b border-border/60 p-3 sm:p-4 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between px-4 pb-3 pt-2">
                <p className="text-[15px] font-medium tracking-tight">Email logs</p>
                <p className="text-[12.5px] text-muted-foreground">Today</p>
              </div>
              <LogList cases={CASES} index={index} onPick={pick} />
              <p className="mt-auto hidden px-4 pb-2 text-[12.5px] text-muted-foreground lg:block">Pick an email to see what happened to it.</p>
            </div>
            <CaseDetail item={CASES[index]} active={seen} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
