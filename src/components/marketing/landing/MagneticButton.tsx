import { useEffect, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { cn } from "@/lib/utils";
import { isDesktopPointer, prefersReducedMotion } from "@/lib/motion-preference";

/**
 * Link that leans toward the cursor and springs back on leave. The label
 * moves a little further than the button for a layered, physical feel.
 */
export function MagneticButton({
  to,
  children,
  variant = "primary",
  className,
  testId,
  strength = 0.35,
}: {
  to: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
  testId?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const label = labelRef.current;
    if (!el || !label || prefersReducedMotion() || !isDesktopPointer()) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const lxTo = gsap.quickTo(label, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const lyTo = gsap.quickTo(label, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });

    function move(e: MouseEvent) {
      const r = el!.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      xTo(dx * strength);
      yTo(dy * strength);
      lxTo(dx * strength * 0.4);
      lyTo(dy * strength * 0.4);
    }
    function leave() {
      xTo(0); yTo(0); lxTo(0); lyTo(0);
    }
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    return () => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    };
  }, [strength]);

  return (
    <Link
      ref={ref}
      to={to}
      data-testid={testId}
      data-press
      className={cn(
        "group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full px-7 text-[15px] font-medium",
        variant === "primary"
          ? "bg-primary text-black shadow-[0_0_0_1px_hsl(var(--primary)/0.6),0_10px_40px_-10px_hsl(var(--primary)/0.8),inset_0_1px_0_rgba(255,255,255,0.35)]"
          : "bg-white/[0.04] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)] backdrop-blur-md hover:bg-white/[0.08]",
        "transition-[background-color,box-shadow] duration-300",
        className,
      )}
    >
      {variant === "primary" ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,0.55)_50%,transparent_70%)] transition-transform duration-700 ease-out group-hover:translate-x-full"
        />
      ) : null}
      <span ref={labelRef} className="relative inline-flex items-center gap-2">
        {children}
      </span>
    </Link>
  );
}
