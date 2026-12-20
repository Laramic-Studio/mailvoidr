import type { ComponentType } from "react";
import type { ProductMenuIcon } from "@/content/marketing/nav";
import { NewsletterDrawing } from "./NewsletterDrawing";
import { AgentDrawing, DomainDrawing, SandboxDrawing, SendDrawing, TeamDrawing, WebhookDrawing } from "./drawings";

const PREVIEWS: Record<ProductMenuIcon, { title: string; Drawing: ComponentType }> = {
  newsletter: { title: "Write once, reach every subscriber", Drawing: NewsletterDrawing },
  send: { title: "Your app asks, and the email is on its way", Drawing: SendDrawing },
  test: { title: "Catch test emails before they reach anyone", Drawing: SandboxDrawing },
  verify: { title: "Emails that come from your own name", Drawing: DomainDrawing },
  observe: { title: "Know what happened to every email", Drawing: WebhookDrawing },
  team: { title: "The right access for everyone you invite", Drawing: TeamDrawing },
  agent: { title: "Ask your AI assistant how a send went", Drawing: AgentDrawing },
};

/** The large drawing beside the menu. It follows whatever you point at. */
export function ProductPreview({ item }: { item: ProductMenuIcon }) {
  const { title, Drawing } = PREVIEWS[item];
  return (
    <div className="hidden flex-col sm:flex">
      <div className="relative aspect-[16/9] overflow-hidden rounded-[1.25rem] bg-foreground/[0.04]">
        <div key={item} className="absolute inset-0 p-8">
          <Drawing />
        </div>
      </div>
      <div key={`t-${item}`} className="animate-fade">
        <p className="mt-4 text-[17px] font-medium leading-snug tracking-tight">{title}</p>
      </div>
    </div>
  );
}
