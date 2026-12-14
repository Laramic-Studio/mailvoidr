import { forwardRef } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * The one marketing button. Supabase-style: compact, solid fill, thin lighter border.
 * Used by the navbar and the hero, so a change here changes both.
 */
export type MarketingButtonVariant = "primary" | "secondary";
export type MarketingButtonSize = "sm" | "md";

const base =
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md border font-medium transition-[background-color,border-color,color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const variants: Record<MarketingButtonVariant, string> = {
  primary: "border-primary/60 bg-[hsl(151_75%_22%)] text-white hover:border-primary/80 hover:bg-[hsl(151_75%_26%)]",
  secondary: "border-border bg-muted/70 text-foreground hover:border-foreground/25 hover:bg-accent",
};

const sizes: Record<MarketingButtonSize, string> = {
  sm: "h-[34px] px-3.5 text-[13.5px]",
  md: "h-[38px] px-4 text-[14px]",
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
