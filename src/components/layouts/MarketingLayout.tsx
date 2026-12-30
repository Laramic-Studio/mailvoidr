import { useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { CurtainFooter } from "@/components/marketing/curtain/CurtainFooter";
import { CurtainHem } from "@/components/marketing/curtain/CurtainHem";
import { PageFrame } from "@/components/marketing/PageFrame";
import { useHashScroll } from "@/components/marketing/landing/useHashScroll";
import { useSmoothScroll } from "@/components/marketing/landing/useSmoothScroll";
import { cn } from "@/lib/utils";
import { warmPages } from "@/routes/warm-pages";
import { MarketingHeader } from "./marketing/MarketingHeader";
import "@/styles/marketing-light.css";

export function MarketingLayout({
  children,
  immersive = false,
  header,
}: {
  children: ReactNode;
  /** Full-bleed page with smooth scroll and a floating header. */
  immersive?: boolean;
  /** Replaces the usual navbar. */
  header?: ReactNode;
}) {
  useSmoothScroll(immersive);
  useHashScroll();
  useEffect(warmPages, []);
  const { resolvedTheme } = useTheme();
  // Immersive pages were built dark; in light theme, marketing-light.css recolours them.
  const light = immersive && resolvedTheme === "light";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("mkt-light", light);
    // The phone's status bar takes the page's colour, so the navbar's notch runs into it.
    const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const before = bar?.content;
    if (bar) bar.content = resolvedTheme === "light" ? "#fafafa" : "#0a0a0a";
    return () => {
      root.classList.remove("mkt-light");
      if (bar && before) bar.content = before;
    };
  }, [light, resolvedTheme]);

  return (
    <div className={cn("mkt-tone flex min-h-screen flex-col bg-background text-foreground", immersive && "grain", immersive && !light && "dark")}>
      {header ?? <MarketingHeader immersive={immersive} />}
      <main data-curtain className="relative z-10 flex-1 bg-background">
        {immersive ? (
          children
        ) : (
          <div className="page-canvas">
            <PageFrame>{children}</PageFrame>
          </div>
        )}
        <CurtainHem />
      </main>
      <CurtainFooter />
    </div>
  );
}
