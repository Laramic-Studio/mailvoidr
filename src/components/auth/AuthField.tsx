import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { FIELD } from "@/components/avara/TextField";
import { marketingButtonClass } from "@/components/marketing/MarketingButton";
import { cn } from "@/lib/utils";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  rightLabel?: ReactNode;
}

/** Shared look for auth inputs (also used by PasswordField). */
export const authInputClass = cn(FIELD, "h-11 rounded-full text-[14px] read-only:text-muted-foreground");

/** Round secondary button for auth screens (social sign-in, resend): the marketing secondary button. */
export const authSecondaryButtonClass = marketingButtonClass("secondary", "md", "h-11 w-full gap-2.5 disabled:cursor-not-allowed disabled:opacity-60");

export function AuthLabel({ htmlFor, label, rightLabel }: { htmlFor: string; label: string; rightLabel?: ReactNode }) {
  return (
    <div className="mb-1.5 flex items-center justify-between px-1">
      <label htmlFor={htmlFor} className="text-[13px]">
        {label}
      </label>
      {rightLabel}
    </div>
  );
}

export function AuthField({ label, rightLabel, disabled, className, id, ...props }: AuthFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div>
      <AuthLabel htmlFor={inputId} label={label} rightLabel={rightLabel} />
      <input id={inputId} disabled={disabled} className={cn(authInputClass, className)} {...props} />
    </div>
  );
}
