import { useState } from "react";
import { cn } from "@/lib/utils";
import { CLIENTS, type ClientId } from "../content";
import { CopyIcon, useCopy } from "./ui";

/** Pick your agent, copy one line. The main action for people who build by prompting. */
export function ConnectBox({ tone = "dark", className }: { tone?: "dark" | "mint"; className?: string }) {
  const [id, setId] = useState<ClientId>("claude");
  const client = CLIENTS.find((c) => c.id === id)!;
  const { copied, copy } = useCopy();
  const dark = tone === "dark";
  return (
    <div className={cn("w-full max-w-[660px]", className)}>
      <div role="tablist" aria-label="Choose your agent" className="noscroll flex gap-1 overflow-x-auto">
        {CLIENTS.map((c) => (
          <button
            key={c.id}
            role="tab"
            type="button"
            aria-selected={c.id === id}
            onClick={() => setId(c.id)}
            className={cn(
              "h-10 shrink-0 rounded-t-[10px] px-4 text-[14px] font-medium transition-colors",
              c.id === id ? (dark ? "bg-tray text-fog" : "bg-ink text-fog") : dark ? "text-ash hover:text-fog" : "text-ink/70 hover:text-ink",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => copy(client.code)}
        aria-label={`Copy the ${client.name} setup`}
        className={cn("group flex w-full items-center gap-4 rounded-b-[12px] rounded-tr-[12px] p-4 text-left transition-colors", dark ? "bg-tray hover:bg-[#232b27]" : "bg-ink text-fog hover:bg-[#16211b]")}
      >
        <code className="noscroll min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-[12.5px] leading-6">{client.short}</code>
        <span className={cn("flex h-8 shrink-0 items-center gap-2 rounded-md px-2 text-[13px] font-medium", copied ? "text-mint" : "text-ash group-hover:text-fog")}>
          <CopyIcon done={Boolean(copied)} />
          <span className="hidden sm:inline">{copied ? "Copied" : "Copy"}</span>
        </span>
      </button>
    </div>
  );
}
