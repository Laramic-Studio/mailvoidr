import { useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { CurtainFooter } from "@/components/marketing/curtain/CurtainFooter";
import { CurtainHem } from "@/components/marketing/curtain/CurtainHem";
import { PageFrame } from "@/components/marketing/PageFrame";
import { useHashScroll } from "@/components/marketing/landing/useHashScroll";
import { useSmoothScroll } from "@/components/marketing/landing/useSmoothScroll";
import { cn } from "@/lib/utils";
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
  const { resolvedTheme } = useTheme();
  // Immersive pages were built dark; in light theme, marketing-light.css recolours them.
  const light = immersive && resolvedTheme === "light";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("mkt-light", light);
    return () => root.classList.remove("mkt-light");
  }, [light]);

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
