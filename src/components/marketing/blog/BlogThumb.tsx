import type { ComponentType } from "react";
import { NewsletterDrawing } from "@/components/marketing/product-menu/NewsletterDrawing";
import { AgentDrawing, DomainDrawing, SandboxDrawing, SendDrawing, TeamDrawing, WebhookDrawing } from "@/components/marketing/product-menu/drawings";
import { cn } from "@/lib/utils";
import type { BlogPostSummary } from "@/types/blog";
import { FormDrawing, ImportDrawing } from "./drawings";

/** The drawings a post can use when it has no image of its own. Keys match BlogPost::COVER_ARTS on the server. */
const DRAWINGS: Record<string, ComponentType> = {
  newsletter: NewsletterDrawing,
  import: ImportDrawing,
  form: FormDrawing,
  domain: DomainDrawing,
  team: TeamDrawing,
  sandbox: SandboxDrawing,
  send: SendDrawing,
  logs: WebhookDrawing,
  ai: AgentDrawing,
};

/** The post's picture: its uploaded image, or else its drawing. */
export function BlogThumb({ post, className, padding = "p-8" }: { post: Pick<BlogPostSummary, "title" | "cover_url" | "cover_art">; className?: string; padding?: string }) {
  const Drawing = DRAWINGS[post.cover_art ?? ""] ?? NewsletterDrawing;

  return (
    <div className={cn("relative overflow-hidden rounded-[1.25rem] bg-foreground/[0.04]", className)}>
      {post.cover_url ? (
        <img src={post.cover_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className={cn("absolute inset-0", padding)}>
          <Drawing />
        </div>
      )}
    </div>
  );
}
