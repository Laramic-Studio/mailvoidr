import { REGEXP_ONLY_DIGITS } from "input-otp";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { cn } from "@/lib/utils";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  length?: number;
  id?: string;
  "data-testid"?: string;
}

export function OtpInput({
  value,
  onChange,
  disabled = false,
  length = 6,
  id,
  "data-testid": testId,
}: OtpInputProps) {
  return (
    <InputOTP
      id={id}
      data-testid={testId}
      maxLength={length}
      pattern={REGEXP_ONLY_DIGITS}
      value={value}
      onChange={onChange}
      disabled={disabled}
      inputMode="numeric"
      autoComplete="one-time-code"
    >
      <InputOTPGroup className="grid w-full grid-cols-6 gap-2">
        {Array.from({ length }).map((_, index) => (
          <InputOTPSlot
            key={index}
            index={index}
            data-testid={testId ? `${testId}-${index}` : undefined}
            className={cn(
              "aspect-square h-auto w-full flex-1 rounded-xl border-0 bg-white/[0.03] font-code text-[22px] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.09)] transition-[box-shadow,background-color,transform] duration-300",
              "first:rounded-xl last:rounded-xl data-[active=true]:z-10 data-[active=true]:scale-[1.04] data-[active=true]:bg-white/[0.05] data-[active=true]:shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.8),0_0_0_4px_hsl(var(--primary)/0.14)] data-[active=true]:ring-0 data-[filled=true]:shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.45)]",
            )}
          />
        ))}
      </InputOTPGroup>
    </InputOTP>
  );
}
