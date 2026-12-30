import { useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { CurtainHem } from "@/components/marketing/curtain/CurtainHem";
import { PageFrame } from "@/components/marketing/PageFrame";
import { useHashScroll } from "@/components/marketing/landing/useHashScroll";
import { useSmoothScroll } from "@/components/marketing/landing/useSmoothScroll";
import { useApiStatus } from "@/hooks/useApiStatus";
import { cn } from "@/lib/utils";
import Footer from "./footer";
import { MarketingHeader } from "./marketing/MarketingHeader";
import "@/styles/marketing-light.css";

export function MarketingLayout({
  children,
  immersive = false,
  header,
  curtainFooter,
}: {
  children: ReactNode;
  /** Full-bleed page with smooth scroll and a floating header. */
  immersive?: boolean;
  /** Replaces the usual navbar. */
  header?: ReactNode;
  /** Replaces the usual footer on an immersive page, which then lifts off it like a curtain. */
  curtainFooter?: ReactNode;
}) {
  useSmoothScroll(immersive);
  useHashScroll();
  const status = useApiStatus();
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
      {immersive ? (
        <>
          <main
            data-curtain={curtainFooter ? "" : undefined}
            className={cn("flex-1", curtainFooter && "relative z-10 bg-background")}
          >
            {children}
            {curtainFooter && <CurtainHem />}
          </main>
          {curtainFooter ?? <Footer {...status} forceDark={!light} />}
        </>
      ) : (
        <div className="page-canvas flex-1">
          <PageFrame>
            <main>{children}</main>
            <Footer {...status} />
          </PageFrame>
        </div>
      )}
    </div>
  );
}
