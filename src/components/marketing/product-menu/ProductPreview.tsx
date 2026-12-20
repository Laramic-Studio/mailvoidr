import type { ComponentType } from "react";
import type { ProductMenuIcon } from "@/content/marketing/nav";
import { AgentDrawing, DomainDrawing, SandboxDrawing, SendDrawing, TeamDrawing, WebhookDrawing } from "./drawings";

const PREVIEWS: Record<ProductMenuIcon, { tag: string; title: string; Drawing: ComponentType }> = {
  send: { tag: "Send", title: "One call, and your email is queued", Drawing: SendDrawing },
  test: { tag: "Sandbox", title: "Catch test mail before it reaches anyone", Drawing: SandboxDrawing },
  verify: { tag: "Domains", title: "Send as your brand with DKIM and SPF", Drawing: DomainDrawing },
  observe: { tag: "Logs and webhooks", title: "Every event, signed and replayable", Drawing: WebhookDrawing },
  team: { tag: "Teams", title: "Roles and access for everyone on the project", Drawing: TeamDrawing },
  agent: { tag: "MCP", title: "Ask your AI assistant how a send went", Drawing: AgentDrawing },
};

/** The large drawing beside the menu. It follows whatever you point at. */
export function ProductPreview({ item }: { item: ProductMenuIcon }) {
  const { tag, title, Drawing } = PREVIEWS[item];
  return (
    <div className="hidden flex-col sm:flex">
      <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-[#262626] bg-[#1a1a1a]">
        <div key={item} className="absolute inset-0 p-8">
          <Drawing />
        </div>
      </div>
      <div key={`t-${item}`} className="animate-fade">
        <p className="mt-4 font-code text-[10.5px] uppercase tracking-[0.12em] text-white/40">{tag}</p>
        <p className="mt-1.5 font-sora text-[19px] font-medium leading-snug tracking-[-0.02em] text-white/90">{title}</p>
      </div>
    </div>
  );
}
