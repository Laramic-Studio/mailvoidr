import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuthLabel, authInputClass } from "./AuthField";

interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  rightLabel?: ReactNode;
}

export function PasswordField({ label, rightLabel, disabled, className, id, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div>
      <AuthLabel htmlFor={inputId} label={label} rightLabel={rightLabel} />
      <div className="relative">
        <input
          id={inputId}
          type={visible ? "text" : "password"}
          disabled={disabled}
          className={cn(authInputClass, "pr-12", className)}
          {...props}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((current) => !current)}
          className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-white/40 transition-colors hover:bg-white/[0.06] hover:text-white disabled:opacity-60"
        >
          {visible ? <EyeOff className="pop-in h-4 w-4" /> : <Eye className="pop-in h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
