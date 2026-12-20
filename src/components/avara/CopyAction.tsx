import { Check, Copy } from "lucide-react";
import { useCopy } from "@/hooks/useCopy";
import { IconAction } from "./IconAction";

/** A round button that copies `text` and turns into a tick for a moment. `label` names what is copied. */
export function CopyAction({ text, label, testId }: { text: string; label: string; testId?: string }) {
  const { copied, copy } = useCopy();
  return (
    <IconAction
      icon={copied ? Check : Copy}
      label={copied ? "Copied" : `Copy ${label}`}
      data-testid={testId}
      className={copied ? "text-primary hover:text-primary dark:text-primary" : undefined}
      onClick={() => void copy(text)}
    />
  );
}
