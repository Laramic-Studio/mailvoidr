import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  rightLabel?: ReactNode;
}

/** Shared look for auth inputs (also used by PasswordField). */
export const authInputClass =
  "w-full rounded-xl bg-white/[0.03] px-4 py-3 text-[14.5px] text-white placeholder:text-white/25 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)] outline-none transition-[box-shadow,background-color] duration-300 hover:bg-white/[0.045] focus:bg-white/[0.05] focus:shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.75),0_0_0_4px_hsl(var(--primary)/0.12)] read-only:text-white/60 disabled:cursor-not-allowed disabled:opacity-60";

export function AuthLabel({ htmlFor, label, rightLabel }: { htmlFor: string; label: string; rightLabel?: ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between">
      <label htmlFor={htmlFor} className="font-code text-[10.5px] uppercase tracking-[0.16em] text-white/45">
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
