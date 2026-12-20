import { TRAY, WELL } from "@/components/avara/styles";
import { cn } from "@/lib/utils";

/** A sign-up form as visitors see it. */
export function SignupArt({ on }: { on: boolean }) {
  return (
    <div className={cn(TRAY, "p-5")}>
      <p className="text-[15px] font-medium tracking-tight">Join our newsletter</p>
      <p className="mt-1 text-[13px] text-muted-foreground">One short email every Friday.</p>
      <div className={cn(WELL, "mt-4 flex items-center justify-between gap-2 rounded-full py-1 pl-4 pr-1 text-[13px]")}>
        <span className={cn("truncate transition-opacity delay-300 duration-700", on ? "opacity-100" : "opacity-0")}>ada@example.com</span>
        <span className="shrink-0 rounded-full bg-[hsl(151_75%_22%)] px-4 py-2 text-[12.5px] font-medium text-white">Subscribe</span>
      </div>
    </div>
  );
}
