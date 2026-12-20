import type { ReactNode } from "react";
import { useSwapBlur } from "@/components/avara/motion";
import { MENU_TILE } from "@/components/avara/styles";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface FormSelectOption {
  value: string;
  label: string;
  /** A small icon, shown on a tile before the label. */
  leading?: ReactNode;
}

interface FormSelectProps {
  label?: string;
  /** Names the field for screen readers when there is no visible `label`. */
  ariaLabel?: string;
  placeholder?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly FormSelectOption[];
  disabled?: boolean;
  hint?: string;
  className?: string;
  triggerClassName?: string;
  "data-testid"?: string;
}

export function FormSelect({
  label,
  ariaLabel,
  placeholder = "Select…",
  value,
  onValueChange,
  options,
  disabled = false,
  hint,
  className,
  triggerClassName,
  "data-testid": testId,
}: FormSelectProps) {
  const valueRef = useSwapBlur<HTMLSpanElement>(value);

  return (
    <div className={className}>
      {label && <label className="label-mono block mb-1.5">{label}</label>}
      <Select
        value={value || undefined}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <SelectTrigger
          data-testid={testId}
          aria-label={ariaLabel}
          className={triggerClassName}
        >
          <span ref={valueRef}>
            <SelectValue placeholder={placeholder} />
          </span>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.leading ? (
                <span className="flex items-center gap-2.5">
                  <span className={MENU_TILE}>{option.leading}</span>
                  <span className="truncate">{option.label}</span>
                </span>
              ) : (
                option.label
              )}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint && (
        <p className="mt-1.5 text-[11.5px] text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
