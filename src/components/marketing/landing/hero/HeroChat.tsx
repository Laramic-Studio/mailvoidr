import { ArrowUp } from "lucide-react";
import { useState, type FormEvent, type Ref } from "react";
import { FOCUS, WELL, WELL_HOVER } from "@/components/avara/styles";
import { HERO_CHAT, type FlowFocus } from "@/content/marketing/home-hero";
import { cn } from "@/lib/utils";
import { ChatMessages } from "./ChatMessages";
import { FlowCard, FlowCardHead, FlowChip } from "./FlowCard";
import { useHeroChat } from "./useHeroChat";

/** Step 3: ask about the email in plain words. The answers are examples, and the card says so. */
export function HeroChat({ cardRef, onFocus }: { cardRef: Ref<HTMLDivElement>; onFocus: (focus: FlowFocus) => void }) {
  const { messages, thinking, typing, busy, ask } = useHeroChat(onFocus);
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (ask(draft)) setDraft("");
  };

  return (
    <FlowCard ref={cardRef} active={focused}>
      <FlowCardHead title={HERO_CHAT.title} chip={<FlowChip muted>Example</FlowChip>} />
      <ChatMessages messages={messages} typing={typing} thinking={thinking} />
      <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 [scrollbar-width:none] lg:flex-wrap lg:px-5">
        {HERO_CHAT.suggestions.map((s) => (
          <button
            key={s}
            type="button"
            disabled={busy}
            onClick={() => ask(s)}
            className={cn(WELL, WELL_HOVER, FOCUS, "shrink-0 rounded-full px-3 py-1.5 text-[12px] transition-colors duration-300 disabled:opacity-50")}
          >
            {s}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className={cn(WELL, "mx-3 mb-3 flex items-center gap-2 rounded-full py-1 pl-4 pr-1")}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          maxLength={140}
          aria-label="Ask about this email"
          placeholder={HERO_CHAT.placeholder}
          className="h-8 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          aria-label="Ask"
          disabled={busy || !draft.trim()}
          className={cn(FOCUS, "grid h-8 w-8 place-items-center rounded-full bg-[hsl(151_75%_22%)] text-white transition-opacity duration-300 disabled:opacity-40")}
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
      </form>
    </FlowCard>
  );
}
