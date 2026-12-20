import { Check } from "lucide-react";
import { useEffect, useRef } from "react";
import { WELL } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "./useHeroChat";

/** The conversation so far, kept scrolled to the latest line. */
export function ChatMessages({ messages, typing, thinking }: { messages: ChatMessage[]; typing: ChatMessage | null; thinking: boolean }) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = list.current;
    el?.scrollTo?.({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typing, thinking]);

  return (
    <div ref={list} aria-live="polite" className="h-[150px] space-y-3 overflow-y-auto px-4 py-3 text-[13px] leading-snug [scrollbar-width:none] lg:h-[190px] lg:px-5">
      {(typing ? [...messages, typing] : messages).map((m, i) =>
        m.role === "user" ? (
          <p key={i} className={cn(WELL, "ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md px-3 py-2")}>{m.text}</p>
        ) : (
          <div key={i} className="max-w-[92%]">
            {m.tool && (
              <p className="mb-1 flex items-center gap-1 text-[11.5px] text-muted-foreground">
                <Check className="h-3 w-3 text-primary" /> {m.tool}
              </p>
            )}
            <p>
              {m.text}
              {m === typing && <span className="ml-0.5 inline-block h-3 w-[5px] translate-y-0.5 animate-pulse bg-primary" />}
            </p>
          </div>
        ),
      )}
      {thinking && (
        <p className="flex items-center gap-1" aria-label="Thinking">
          <span className="chat-dot" />
          <span className="chat-dot [animation-delay:0.15s]" />
          <span className="chat-dot [animation-delay:0.3s]" />
        </p>
      )}
    </div>
  );
}
