import { useCallback, useEffect, useRef, useState } from "react";
import { HERO_CHAT, heroReply, type FlowFocus } from "@/content/marketing/home-hero";

export type ChatMessage = { role: "user" | "agent"; text: string; tool?: string };

const OPENING: ChatMessage[] = [
  { role: "user", text: HERO_CHAT.ask },
  { role: "agent", text: HERO_CHAT.answer, tool: HERO_CHAT.tool },
];

/** The example chat: takes a question, waits a moment, then types the answer out. */
export function useHeroChat(onFocus: (focus: FlowFocus) => void) {
  const [messages, setMessages] = useState(OPENING);
  const [thinking, setThinking] = useState(false);
  const [typing, setTyping] = useState<ChatMessage | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const busy = thinking || typing !== null;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const ask = useCallback(
    (raw: string) => {
      const question = raw.trim().slice(0, 140);
      if (!question || busy) return false;
      const { text, tool, focus } = heroReply(question);
      setMessages((m) => [...m, { role: "user", text: question }]);
      setThinking(true);
      const type = (shown: number) => {
        if (shown >= text.length) {
          setTyping(null);
          setMessages((m) => [...m, { role: "agent", text, tool }]);
          return;
        }
        setTyping({ role: "agent", text: text.slice(0, shown), tool });
        timer.current = window.setTimeout(() => type(shown + 2), 18);
      };
      timer.current = window.setTimeout(() => {
        setThinking(false);
        onFocus(focus);
        type(2);
      }, 700);
      return true;
    },
    [busy, onFocus],
  );

  return { messages, thinking, typing, busy, ask };
}
