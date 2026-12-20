import type { ReactNode } from 'react';
import { PillButton } from '@/components/avara/PillButton';

/** Back, and the step's main button. */
export function StepFooter({ onBack, onNext, label = 'Continue', busy, disabled, children }: {
  onBack?: () => void;
  onNext: () => void;
  label?: string;
  busy?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {onBack && <PillButton onClick={onBack} className="px-5">Back</PillButton>}
      <PillButton primary busy={busy} disabled={busy || disabled} onClick={onNext} data-testid="campaign-next" className="px-5">{label}</PillButton>
      {children}
    </div>
  );
}
