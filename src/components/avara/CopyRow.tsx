import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { CopyAction } from "./CopyAction";
import { IconAction } from "./IconAction";

/** A setting to paste elsewhere. A `secret` stays hidden until asked for, but can be copied either way. */
export function CopyRow({ label, value, secret, testId }: { label: string; value: string; secret?: boolean; testId?: string }) {
  const [shown, setShown] = useState(false);
  const name = label.toLowerCase();

  return (
    <div className="flex min-h-12 items-center gap-3 py-1.5 sm:gap-4">
      <dt className="w-[5.5rem] shrink-0 text-[13px] text-muted-foreground">{label}</dt>
      <dd data-testid={testId} title={secret ? undefined : value} className="min-w-0 flex-1 truncate font-code text-[13px]">
        {secret && !shown ? "••••••••••••" : value}
      </dd>
      <div className="flex shrink-0 items-center">
        {secret && <IconAction icon={shown ? EyeOff : Eye} label={`${shown ? "Hide" : "Show"} ${name}`} onClick={() => setShown(!shown)} />}
        <CopyAction text={value} label={name} />
      </div>
    </div>
  );
}
