import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import { KeyboardDisplay } from "./KeyboardDisplay";
import { KeyCap } from "./KeyCap";
import { BY_ID, KEYS } from "./keys";
import { ROWS } from "./rows";

const KEY = "h-[42px] rounded-[10px] md:h-[52px]";

type BoardProps = { active: string; onPress: (id: string) => void };

/** Phones: every language as a simple grid. */
function Keypad({ active, onPress }: BoardProps) {
  return (
    <div className="grid grid-cols-6 gap-1.5">
      {KEYS.map((item) => (
        <KeyCap key={item.id} item={item} active={item.id === active} onPress={onPress} className="h-11 rounded-lg" />
      ))}
    </div>
  );
}

function FullBoard({ active, onPress }: BoardProps) {
  return (
    <div className="space-y-2">
      {ROWS.map((row, r) => (
        <div key={r} className="flex gap-1.5 md:gap-2">
          {row.map((k, i) =>
            typeof k === "number" ? (
              <span key={i} aria-hidden style={{ flexGrow: k, flexBasis: 0 }} className={cn(KEY, "border border-[#1d1d1d] bg-[#151515] shadow-[inset_0_-3px_0_rgba(0,0,0,0.45)]")} />
            ) : (
              <KeyCap key={k} item={BY_ID[k]} active={k === active} onPress={onPress} className={KEY} />
            ),
          )}
        </div>
      ))}
    </div>
  );
}

/** A keyboard whose keys are programming languages. It stays dark in both themes. */
export function Keyboard({ active, typed, onPress }: BoardProps & { typed: number }) {
  // Only one board is drawn: a hidden copy would blank the logos that share gradient ids with it.
  const wide = useMediaQuery("(min-width: 640px)");
  return (
    <div
      role="group"
      aria-label="Pick a language"
      className="mkt-dark dark space-y-2 rounded-[22px] border border-[#3a3a3a] bg-[#262626] p-2.5 shadow-[0_50px_90px_-40px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)] [transform:rotate(-1.5deg)] sm:p-3 sm:[transform:rotateX(16deg)_rotate(-3deg)]"
    >
      <KeyboardDisplay item={BY_ID[active]} typed={typed} />

      {wide ? <FullBoard active={active} onPress={onPress} /> : <Keypad active={active} onPress={onPress} />}
    </div>
  );
}
