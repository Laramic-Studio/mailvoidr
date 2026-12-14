import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  rightLabel?: ReactNode;
}

/** Shared look for auth inputs (also used by PasswordField). */
export const authInputClass =
  "h-10 w-full rounded-md border border-[#2b2b2b] bg-[#161616] px-3 text-[14px] text-white placeholder:text-white/25 outline-none transition-[border-color,box-shadow] duration-200 hover:border-[#3a3a3a] focus:border-primary/60 focus:ring-2 focus:ring-primary/15 read-only:text-white/60 disabled:cursor-not-allowed disabled:opacity-60";

/** Flat secondary button for auth screens (social sign-in, resend). Matches the marketing secondary button. */
export const authSecondaryButtonClass =
  "flex h-10 w-full items-center justify-center gap-2.5 rounded-md border border-[#2b2b2b] bg-[#161616] px-4 text-[14px] text-white/85 outline-none transition-[background-color,border-color,color] duration-200 hover:border-[#3a3a3a] hover:bg-[#1c1c1c] hover:text-white focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-60";

export function AuthLabel({ htmlFor, label, rightLabel }: { htmlFor: string; label: string; rightLabel?: ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-white/70">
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
