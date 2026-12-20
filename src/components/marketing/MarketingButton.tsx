import { forwardRef } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * The one marketing button. A round pill, the same shape and colours as the dashboard's.
 * Used by the navbar and the hero, so a change here changes both.
 */
export type MarketingButtonVariant = "primary" | "secondary";
export type MarketingButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border font-medium transition-[background-color,border-color,color,transform] duration-300 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const variants: Record<MarketingButtonVariant, string> = {
  primary: "border-primary/60 bg-[hsl(151_48%_25%)] text-white hover:border-primary/80 hover:bg-[hsl(151_48%_29%)]",
  secondary: "border-transparent bg-foreground/[0.06] text-foreground hover:bg-foreground/[0.1]",
};

const sizes: Record<MarketingButtonSize, string> = {
  sm: "h-9 px-4 text-[13.5px]",
  md: "h-10 px-[18px] text-[14px]",
  lg: "h-12 px-6 text-[15px]",
};

export function marketingButtonClass(variant: MarketingButtonVariant = "primary", size: MarketingButtonSize = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

type Props = LinkProps & { variant?: MarketingButtonVariant; size?: MarketingButtonSize };

export const MarketingButton = forwardRef<HTMLAnchorElement, Props>(function MarketingButton(
  { variant = "primary", size = "md", className, ...props },
  ref,
) {
  return <Link ref={ref} className={marketingButtonClass(variant, size, className)} {...props} />;
});
