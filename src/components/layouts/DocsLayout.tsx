import type { ReactNode } from "react";
import { useParams } from "react-router-dom";
import { DocsHeader } from "@/components/docs/DocsHeader";
import { DocsPager } from "@/components/docs/DocsPager";
import { DocsSidebarNav } from "@/components/docs/DocsSidebarNav";
import { DocsToc, type DocsTocEntry } from "@/components/docs/DocsToc";
import { useDocsScroll } from "@/components/docs/useDocsScroll";
import { getDocsPagination } from "@/content/docs/nav";

interface DocsLayoutProps {
  children: ReactNode;
  toc?: DocsTocEntry[];
  title?: string;
}

/** Docs frame: top bar, guides on the left, the page, and "On this page" on the right. */
export function DocsLayout({ children, toc = [] }: DocsLayoutProps) {
  const { slug } = useParams();
  const { prev, next } = getDocsPagination(slug);
  useDocsScroll();

  return (
    <div className="docs-scope mkt-tone min-h-screen bg-background text-foreground">
      <DocsHeader />
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-10 px-4 py-10 sm:px-6 md:grid-cols-[240px_1fr] md:py-14 lg:grid-cols-[240px_1fr_200px]">
        <aside className="hidden md:block">
          <div className="sticky top-24 -ml-3 max-h-[calc(100vh-7rem)] overflow-y-auto pb-6 [scrollbar-width:thin]">
            <DocsSidebarNav />
          </div>
        </aside>

        <div className="min-w-0 max-w-3xl">
          {children}
          <DocsPager prev={prev} next={next} />
        </div>

        {toc.length > 0 && (
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <DocsToc toc={toc} />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
