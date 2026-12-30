import { NotchCorner } from "@/components/marketing/framed/NotchCorner";

/** The page's bottom edge: its middle hangs lower than its sides, the navbar's notch at the other end of the page. */
export function CurtainHem() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-10 top-full -mt-px h-14 rounded-b-[1.75rem] bg-background md:inset-x-[6.7%] md:h-[62px] md:rounded-b-[2.1rem]">
      <NotchCorner side="left" className="top-0" />
      <NotchCorner side="right" className="top-0" />
    </div>
  );
}
