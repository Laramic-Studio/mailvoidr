import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";

/**
 * The post text. Links to our own pages open inside the app instead of
 * reloading the site. The HTML comes from the server with raw HTML escaped.
 */
export function BlogBody({ html }: { html: string }) {
  const navigate = useNavigate();

  function onClick(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as HTMLElement).closest("a");
    const href = link?.getAttribute("href");
    if (!href?.startsWith("/") || href.startsWith("//") || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    navigate(href);
  }

  return <div className="blog-prose" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />;
}
