import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SOFT, WELL } from "./styles";

/** The rounded look of a text field. Add a height for one line, or a radius for several. */
export const FIELD = cn(
  "w-full min-w-0 px-4 text-[13.5px] outline-none ring-2 ring-transparent transition-shadow duration-300 placeholder:text-muted-foreground focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60",
  SOFT,
  WELL,
);

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Help or a warning under the field. */
  note?: ReactNode;
}

/** One line of text with its label. */
export function TextField({ label, value, onChange, note, className, ...input }: TextFieldProps) {
  return (
    <div className={className}>
      <label className="block text-[13px]">
        {label}
        <input {...input} value={value} onChange={(event) => onChange(event.target.value)} className={cn(FIELD, "mt-1.5 h-11 rounded-full")} />
      </label>
      {note && <div className="mt-1.5 px-4 text-[12.5px] text-muted-foreground">{note}</div>}
    </div>
  );
}
